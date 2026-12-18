"""Run against the static game server using GAME_URL and optionally CHROME_PATH."""
import os

from playwright.sync_api import sync_playwright


def test_recovery():
    base = os.environ.get("GAME_URL", "http://127.0.0.1:8000").rstrip("/")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
        for fail_key in ("", "pip-contribution-pending-v1", "map-v1", "game-v1"):
            page = browser.new_page()
            page.goto(base + "/index.html?test=3")
            page.evaluate("state.stationStory={scene:'platform'};step(4)")
            frame = page.frame_locator("#savingsFrame")
            frame.locator(".cell").nth(4).evaluate("button=>button.click()")
            page.evaluate("""suffix=>{
              window.beforePayment=journeyMap();
              if(!suffix)return;
              const fail=testPrefix+suffix,write=Storage.prototype.setItem;
              Storage.prototype.setItem=function(key,value){
                if(key===fail){Storage.prototype.setItem=write;throw Error('interrupted')}
                return write.call(this,key,value);
              };
            }""", fail_key)
            frame.locator("#confirm").evaluate("b=>b.click()")
            if fail_key == "pip-contribution-pending-v1":
                frame.get_by_text("Не удалось сохранить взнос.", exact=False).wait_for()
                assert page.evaluate("depositCount(journeyMap(),3)") == 0
                frame.locator("#confirm").click()
            elif not fail_key:
                page.wait_for_function("stationStory().scene==='board'")
                page.evaluate("confirmContribution(beforePayment,4,true)")
            page.wait_for_function("typeof stationStory==='function' && stationStory().scene==='board'")
            page.reload()
            assert page.evaluate("""()=>[depositCount(journeyMap(),3),earnedCoinTotal(),
                     journeyPaid(),stationStory().scene,journeyMap().done[4]]""") == [1, 10, 50, "board", True]
            page.evaluate("confirmContribution(journeyMap(),4,false)")
            page.reload()
            assert page.evaluate("[depositCount(journeyMap(),3),earnedCoinTotal(),journeyPaid()]") == [0, 0, 40]
            page.close()
        browser.close()


if __name__ == "__main__":
    test_recovery()
