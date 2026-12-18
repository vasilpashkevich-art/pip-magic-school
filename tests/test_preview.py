"""Start a static server in the game directory, then run with pytest and Playwright installed."""
import json
import os
from datetime import datetime, timedelta

from playwright.sync_api import sync_playwright


def test_preview_matches_game():
    base = os.environ.get("GAME_URL", "http://127.0.0.1:8000").rstrip("/") + "/"
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
        page = browser.new_page()
        page.goto(base + "game-rules.js")
        created = int((datetime.now() - timedelta(days=2)).timestamp() * 1000)
        profile = dict(guidedVersion=1, name="Тест", stage=4, introSeen=True, vaultReady=True,
                       firstFrog="opened", startedAt=created, dayOneDone=True, dayTwoDone=True,
                       trainTicket=dict(carriage=3, seat=12), stationStory=dict(scene="platform"))
        savings = dict(created=created, currency="BYN", goal=400, values=[10]*40,
                       done=[True]*4 + [False]*36, days=[1, 1, 2, 2] + [0]*36)
        keys = ["winter-school-savings-v2", "savings-map-v1"]
        outcomes = []
        for preview in (False, True):
            save_keys = ["qa-chapter-3-game-v1", "qa-chapter-3-map-v1"] if preview else keys
            page.evaluate("pairs => pairs.forEach(([k,v])=>localStorage.setItem(k,v))",
                          list(zip(save_keys, map(json.dumps, (profile, savings)))))
            original = page.evaluate("ks=>ks.map(k=>localStorage.getItem(k))", keys)
            page.goto(base + ("day-five-test.html?day=3" if preview else "index.html"))
            page.wait_for_function("typeof schoolDay === 'function'")
            frame = page.frame_locator("#savingsFrame")
            frame.locator(".cell").nth(4).evaluate("button=>button.click()")
            frame.locator("#confirm").click()
            page.wait_for_function("stationStory().scene==='board'")
            page.reload()
            result = page.evaluate("""()=>[schoolDay(), journeyPaid(), depositCount(journeyMap(),3),
                                       earnedCoinTotal(),stationStory().scene,journeyMap().done[4]]""")
            assert result == [3, 50, 1, 10, "board", True]
            outcomes.append(result)
            if preview:
                assert original == page.evaluate("ks=>ks.map(k=>localStorage.getItem(k))", keys)
        assert outcomes[0] == outcomes[1]
        browser.close()


if __name__ == "__main__":
    test_preview_matches_game()
