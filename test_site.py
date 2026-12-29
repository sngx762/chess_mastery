"""Browser checks (optional): pip install playwright && playwright install chromium."""
from playwright.sync_api import sync_playwright

BASE_URL = "http://127.0.0.1:4173/"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, args=["--no-sandbox"])
    for width, height in [(320, 640), (375, 812), (768, 1024), (1024, 768), (1440, 900)]:
        context = browser.new_context(
            viewport={"width": width, "height": height},
            has_touch=width < 1100,
        )
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(BASE_URL, wait_until="networkidle")
        page.evaluate("localStorage.setItem('hod-konyom-favorites', JSON.stringify([71, 163]))")
        page.reload(wait_until="networkidle")
        page.wait_for_selector(".card-open")

        assert page.locator("#favCount").inner_text() == "2"
        assert page.locator("#favoritesNav").get_attribute("aria-label") == "Избранное: 2 варианта"
        assert page.locator("#resultCount").inner_text() == "Найдено: 258 вариантов"
        assert page.locator(".card-open").count() == 12
        assert page.locator(".mini-board").first.locator(".square").count() == 64
        assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
        assert page.evaluate("[1, 2, 5, 11, 21, 22, 25, 101].map(n => plural(n, ['ход', 'хода', 'ходов']))") == [
            "ход", "хода", "ходов", "ходов", "ход", "хода", "ходов", "ход",
        ]

        assert page.locator(".spotlight-card").count() == 6
        assert page.locator(".hero-stats, .first-move").count() == 0
        assert page.locator(".knight-area").is_visible()
        assert page.locator("#pawnCanvas, .visual-switch").count() == 0
        page.locator('[data-i18n="quickAlien"]').click()
        assert page.evaluate("filteredOpenings().some(o => o.en.includes('Alien')) && filteredOpenings().some(o => o.en.includes('Martian'))")
        page.locator("#reset").click()
        page.locator("#showGambits").click()
        assert page.evaluate("filteredOpenings().length === state.openings.filter(isGambit).length")
        page.locator(".spotlight-card").last.click()
        assert page.locator("#modalTitle").inner_text() == "Будапештский гамбит"
        page.keyboard.press("Escape")
        page.locator("#reset").click()

        page.locator("#loadMore").click()
        assert page.locator(".card-open").count() == 24
        page.locator("#colorFilter").select_option("Black")
        assert page.locator(".card-meta").count() > 0
        assert all("За чёрных" in label for label in page.locator(".card-meta").all_inner_texts())
        page.locator("#reset").click()
        page.locator('[data-category="gambits"]').click()
        assert page.locator(".card-open").count() > 0
        page.locator("#search").fill("Martian")
        assert page.locator(".card-open").count() == 2
        page.locator(".card-open").first.click()
        assert "Марсианский" in page.locator("#modalTitle").inner_text()
        assert page.locator("#openingNote").is_visible()
        assert page.locator("#openingNote a").get_attribute("href").startswith("https://")
        assert page.locator("#board .square").count() == 64
        assert page.locator("#board .square").first.get_attribute("data-square") == "a8"
        position = page.locator("#moveCounter").inner_text()
        page.locator("#flipBoard").click()
        assert page.locator("#board .square").first.get_attribute("data-square") == "h1"
        assert page.locator("#moveCounter").inner_text() == position
        page.locator("#prevMove").click()
        assert page.locator("#moveCounter").inner_text() != position
        cells = page.locator("#board .square").evaluate_all(
            "xs => xs.map(x => { const r = x.getBoundingClientRect(); return [r.width, r.height]; })"
        )
        assert all(abs(cell[0] - cell[1]) < 0.1 for cell in cells)
        assert max(cell[0] for cell in cells) - min(cell[0] for cell in cells) < 0.1
        page.locator("#firstMove").click()
        assert page.locator("#moveCounter").inner_text() == "Начало партии"
        page.locator("#nextMove").click()
        assert page.locator("#moveCounter").inner_text() == "1-й ход · белые"
        page.locator("#modalFavorite").click()
        assert "В избранное" in page.locator("#modalFavorite").inner_text()
        page.keyboard.press("Escape")
        assert page.locator("#modal").is_hidden()
        assert page.locator("#favCount").inner_text() == "1"
        page.reload(wait_until="networkidle")
        assert page.locator("#favCount").inner_text() == "1"
        assert page.evaluate("JSON.parse(localStorage.getItem('hod-konyom-favorites'))") == [71]
        page.locator("#favoritesNav").click()
        assert page.locator(".card-open").count() == 1
        assert page.locator("#resultCount").inner_text() == "Найдено: 1 вариант"
        assert not errors, errors
        assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")

        # --- English version ---
        assert page.locator(".lang-switch").is_visible()
        favs = int(page.locator("#favCount").inner_text())
        page.locator('[data-lang="en"]').click()
        assert page.evaluate("document.documentElement.lang") == "en"
        assert page.title().startswith("ChessTrave")
        assert "atlas of chess openings" in page.title()
        assert "ChessTrave" in page.locator(".brand").inner_text()
        assert "ChessTrave" in page.locator(".site-footer").inner_text()
        assert page.locator("#resultCount").inner_text() == "Found: 1 variant"
        assert page.locator("#favoritesNav").get_attribute("aria-label") == (
            f"Favorites: {favs} variant" + ("s" if favs != 1 else "")
        )
        page.locator("#reset").click()
        assert page.locator("#resultCount").inner_text() == "Found: 258 variants"
        assert page.locator("#catalogTitle").inner_text() == "Opening catalog"
        assert page.locator("#loadMore").inner_text() == "Show more"
        assert page.locator("#search").get_attribute("placeholder") == "Name, move or ECO code"
        assert not page.evaluate(
            "[...document.querySelectorAll('.card-title, .card-moves, .card-bottom')]"
            ".some(el => /[\\u0400-\\u044f]/.test(el.textContent))"
        )
        assert page.evaluate(
            "localStorage.getItem('hod-konyom-lang') === 'en'"
        )
        assert "lang=en" in page.url or page.url.endswith("/")
        page.locator("#search").fill("alien")
        matches = page.locator(".card-open").count()
        assert matches >= 1
        assert page.locator("#resultCount").inner_text() == f"Found: {matches} variants"
        page.locator("#reset").click()
        page.locator("#search").fill("C95")
        assert page.locator(".card-open").count() == 1
        assert page.locator("#resultCount").inner_text() == "Found: 1 variant"
        assert page.locator(".card-title").first.inner_text() == "Ruy López: Breyer"
        page.locator("#reset").click()
        page.locator("#search").fill("alien")
        page.locator(".card-open").first.click()
        assert page.locator("#modalTitle").inner_text() == "Alien Gambit"
        assert page.locator("#modalEn").inner_text() == "Гамбит Пришельца (Alien Gambit)"
        assert not page.evaluate("/[\\u0400-\\u044f]/.test(document.querySelector('#modalDesc').textContent)")
        assert page.locator("#moveCounter").inner_text() == "Move 6 · White"
        assert page.locator("#openingNote").is_visible()
        assert page.locator("#modalFavorite").inner_text() == "♥ In favorites"
        assert page.locator("#board").get_attribute("aria-label").startswith("Chess board. After 6.Nxf7.")
        page.keyboard.press("Escape")
        page.reload(wait_until="networkidle")
        assert page.locator("#resultCount").inner_text() == "Found: 258 variants"
        assert page.locator("#favCount").inner_text() == str(favs)
        page.locator('[data-lang="ru"]').click()
        assert page.evaluate("document.documentElement.lang") == "ru"
        assert page.title().startswith("Ход конём")
        assert "Ход конём" in page.locator(".brand").inner_text()
        assert page.locator("#resultCount").inner_text() == "Найдено: 258 вариантов"
        page.locator("#reset").click()
        assert not errors, errors
        assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")

        if width == 375:
            page.locator("#reset").click()
            page.evaluate("window.scrollTo(0, 0)")
            page.screenshot(path="/home/user/atlas-mobile.png", full_page=True)
        print(f"{width}×{height}: OK")
        context.close()
    browser.close()
