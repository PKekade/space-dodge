import pygame
import time
import random
import os

pygame.font.init()
pygame.mixer.init()

# Window setup
WIDTH, HEIGHT = 1000, 800
WIN = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Space Dodge")

# Load background image and sounds
BG = pygame.transform.scale(pygame.image.load("image.jpg"),(WIDTH, HEIGHT))
pygame.mixer.music.load("background.mp3")
hit_sound = pygame.mixer.Sound("hit.wav")

# Game constants
PLAYER_WIDTH, PLAYER_HEIGHT = 40, 60
PLAYER_VEL = 5
STAR_WIDTH, STAR_HEIGHT = 10, 20
STAR_VEL = 3
FONT = pygame.font.SysFont("comicsans", 30)

player_color = "red"

def get_high_score():
    if os.path.exists("highscore.txt"):
        with open("highscore.txt", "r") as file:
            return float(file.read())
    return 0

def save_high_score(new_high_score):
    with open("highscore.txt", "w") as file:
        file.write(str(new_high_score))

def draw_scrolling_stars(stars_bg):
    for star in stars_bg:
        pygame.draw.circle(WIN, "white", (star[0], star[1]), 2)
        star[1] += 2
        if star[1] > HEIGHT:
            star[1] = 0
            star[0] = random.randint(0, WIDTH)

def draw(player, elapsed_time, stars, score, stars_bg):
    WIN.blit(BG, (0, 0))
    draw_scrolling_stars(stars_bg)

    time_text = FONT.render(f"Time: {round(elapsed_time)}s", 1, "white")
    score_text = FONT.render(f"Score: {int(score)}", 1, "white")
    WIN.blit(time_text, (10, 10))
    WIN.blit(score_text, (10, 40))

    pygame.draw.rect(WIN, player_color, player)

    for star in stars:
        pygame.draw.rect(WIN, "white", star)

    pygame.display.update()

def show_main_menu():
    while True:
        WIN.blit(BG, (0, 0))
        title_text = FONT.render("Welcome to Space Dodge!", 1, "white")
        start_text = FONT.render("Press SPACE to Start or Q to Quit", 1, "white")
        WIN.blit(title_text, (WIDTH/2 - title_text.get_width()/2, HEIGHT/2 - 50))
        WIN.blit(start_text, (WIDTH/2 - start_text.get_width()/2, HEIGHT/2 + 10))
        pygame.display.update()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                exit()
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_SPACE:
                    return
                if event.key == pygame.K_q:
                    pygame.quit()
                    exit()

def choose_player_color():
    global player_color
    choosing = True
    while choosing:
        WIN.blit(BG, (0, 0))
        color_text = FONT.render("Choose Your Player Color", 1, "white")
        option_text = FONT.render("Press R for Red, G for Green, B for Blue", 1, "white")
        WIN.blit(color_text, (WIDTH/2 - color_text.get_width()/2, HEIGHT/2 - 50))
        WIN.blit(option_text, (WIDTH/2 - option_text.get_width()/2, HEIGHT/2))
        pygame.display.update()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                exit()
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_r:
                    player_color = "red"
                    choosing = False
                elif event.key == pygame.K_g:
                    player_color = "green"
                    choosing = False
                elif event.key == pygame.K_b:
                    player_color = "blue"
                    choosing = False

def display_game_over(score):
    high_score = get_high_score()
    if score > high_score:
        save_high_score(score)
        high_score = score

    WIN.blit(BG, (0, 0))
    lost_text = FONT.render("YOU LOST!", 1, "white")
    score_text = FONT.render(f"Your Score: {int(score)}", 1, "white")
    high_score_text = FONT.render(f"High Score: {int(high_score)}", 1, "white")
    restart_text = FONT.render("Press R to Restart or Q to Quit", 1, "white")

    WIN.blit(lost_text, (WIDTH/2 - lost_text.get_width()/2, HEIGHT/2 - 70))
    WIN.blit(score_text, (WIDTH/2 - score_text.get_width()/2, HEIGHT/2 - 30))
    WIN.blit(high_score_text, (WIDTH/2 - high_score_text.get_width()/2, HEIGHT/2 + 10))
    WIN.blit(restart_text, (WIDTH/2 - restart_text.get_width()/2, HEIGHT/2 + 50))

    pygame.display.update()

def main():
    show_main_menu()
    choose_player_color()
    pygame.mixer.music.play(-1)  # Start background music

    run = True
    player = pygame.Rect(200, HEIGHT - PLAYER_HEIGHT, PLAYER_WIDTH, PLAYER_HEIGHT)
    clock = pygame.time.Clock()
    start_time = time.time()
    elapsed_time = 0
    score = 0
    start_add_increment = 2000
    star_count = 0
    stars = []
    hit = False
    paused = False

    stars_bg = [[random.randint(0, WIDTH), random.randint(0, HEIGHT)] for _ in range(100)]

    while run:
        clock_tick = clock.tick(60)
        if not paused and not hit:
            star_count += clock_tick
            elapsed_time = time.time() - start_time
            score = elapsed_time * 10

            if star_count > start_add_increment:
                for _ in range(3):
                    star_x = random.randint(0, WIDTH - STAR_WIDTH)
                    star = pygame.Rect(star_x, -STAR_HEIGHT, STAR_WIDTH, STAR_HEIGHT)
                    stars.append(star)
                start_add_increment = max(200, start_add_increment - 50)
                star_count = 0

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                run = False
                break

            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_p and not hit:
                    paused = True
                    while paused:
                        pause_text = FONT.render("Game Paused - Press R to Resume", 1, "white")
                        WIN.blit(pause_text, (WIDTH/2 - pause_text.get_width()/2, HEIGHT/2))
                        pygame.display.update()
                        for e in pygame.event.get():
                            if e.type == pygame.QUIT:
                                pygame.quit()
                                exit()
                            if e.type == pygame.KEYDOWN and e.key == pygame.K_r:
                                paused = False

        keys = pygame.key.get_pressed()
        if not paused and not hit:
            if keys[pygame.K_LEFT] and player.x - PLAYER_VEL >= 0:
                player.x -= PLAYER_VEL
            if keys[pygame.K_RIGHT] and player.x + PLAYER_VEL + player.width <= WIDTH:
                player.x += PLAYER_VEL

            for star in stars[:]:
                star.y += STAR_VEL
                if star.y > HEIGHT:
                    stars.remove(star)
                elif star.y + star.height >= player.y and star.colliderect(player):
                    stars.remove(star)
                    hit_sound.play()
                    hit = True
                    break

        if hit:
            display_game_over(score)
            waiting_for_input = True
            while waiting_for_input:
                for event in pygame.event.get():
                    if event.type == pygame.QUIT:
                        waiting_for_input = False
                        run = False
                    if event.type == pygame.KEYDOWN:
                        if event.key == pygame.K_r:
                            main()  # Restart the game
                            return
                        if event.key == pygame.K_q:
                            waiting_for_input = False
                            run = False
            break

        draw(player, elapsed_time, stars, score, stars_bg)

    pygame.quit()

if __name__ == "__main__":
    main()
