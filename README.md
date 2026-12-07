# 毛根藍莓寶寶 DIY 教學｜一頁式（12/07 現場教學）

芬妮手作 Fenny Studio。2026-12-07 Sally：做成「免膠聖誕花環活動版」那種一頁式，往下滑就能看完全部步驟（取代原本照聖誕樹簡報做的投影片版）。

正式網址（2026-12-07 Sally 看過本機預覽說「可以上線」）：https://fennystudio.github.io/fenny-blueberry-workshop/
`images/qr-page.svg`、`qr-page.png` 是這個網址的 QRcode，給現場投影或印出來；repo 名稱若改要重產。

## 內容從哪來
- 最上面一排：左邊深／淺藍莓商品圖上下疊，右邊「七步速覽」影片（Sally 12/07 指定這樣排）。速覽片是 Sally 12/07 自己從 CapCut 匯出的 `20261207藍莓寶寶現場教學/藍莓寶寶_七步速覽.mp4`（她加了開頭、結尾展示），只壓成 720p 放 `steps/preview.mp4`，封面是開頭 2.5 秒那格。
- 7 步影片：Sally 12/07 手改的 CapCut 草稿「藍莓寶寶_詳細教學_claude_v4」原樣抽 EDL、渲 1080，依她的 7 張步驟卡切開（`_work/cut.py`）。
  EDL 與整支 1080 檔在 X9：`20261207藍莓寶寶現場教學/fenny_blueberry_workshop_deck_20261207_claude/`。
- 每步的文字：都是她草稿裡的字卡，只把幾張接成一句，沒有加新的說法。
- 材料：照她的備貨表（`~/my-skills/output/pdf/免膠系列｜藍莓寶寶/藍莓寶寶備貨與LINE版.md`）換算成每份。膠是手工膠（Sally 12/07 確認；備貨表寫的熱熔膠條不適用這頁）。
- 主視覺：9 月的藍莓寶寶商品圖（X9 `20260906 藍莓寶寶 藍霉運/IMG_8350、8351`）。
- 頁尾：IG、LINE、線上商店（和聖誕樹現場教學一樣三個）。GA4 事件前綴 `blueberry_workshop_`，不跟其他頁混。

## 重建
`python3 _work/cut.py`（切 7 段）→ `python3 _work/gen.py`（產 index.html＋tracking.json）→ `node --test tests/tracking.test.js`。
學員直接看某一步：網址加 `#step-1` ～ `#step-7`，材料是 `#step-prep`。

`_work/`（切片、產頁的程式與版型）照花環頁慣例只留在本機 `~/Documents/fenny-blueberry-workshop/_work/`，不進公開 repo。
