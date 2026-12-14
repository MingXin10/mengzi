# 孟子白話翻譯專案

把《孟子》全書逐章整理成「原文＋現代口語白話＋難字注釋」，做成一個 HTML artifact，之後分享給別人看。

## 成品

- 網站（GitHub Pages）：https://mingxin10.github.io/mengzi/ ，repo https://github.com/MingXin10/mengzi ，從 main 根目錄發布。commit 後 `git push` 就會更新網站。這個 repo 的 commit email 用 GitHub noreply 信箱（已設在 repo 的 git config），不要用公司信箱。
- HTML artifact「孟子」：https://claude.ai/artifact/6hux4JszVPitLs77LHHbmj（slug `2e341342-f42c-4f5c-8337-82ca72facfca`）
- 檔案（全部照原路徑發布成 artifact 的檔案）：
  - `index.html`：只有頁面骨架。
  - `style.css`：樣式（黑底；原文金色、白話青綠色、難字灰色；注音直排在字右側）。
  - `app.js`：讀 `toc.json`，再按需 fetch 該章 JSON；篇／章下拉選單、上一章／下一章按鈕（全書第一章沒有上一章、最後一章沒有下一章）、網址 hash `#p<篇序>-<章序>`、左右方向鍵翻章、右上角「隱藏／顯示白話」按鈕（狀態記在 localStorage）。
  - `chapters/<篇序兩位>-<章序兩位>.json`：每章一個檔，例 `01-02.json` = 梁惠王上第 2 章。格式 `{"pian":"梁惠王上","ch":2,"paras":[{"orig":"…","trans":"…","notes":["…"]}]}`。
  - `toc.json`：目錄，由 `build.py` 依 chapters 產生，不要手改。
- 發布：`python3 build.py` → `publish_files`（slug 如上，base_version 用上次發布結果或 `get_artifact`）。新增章節時只需傳 `toc.json` 和新的 `chapters/*.json`（patch 模式，其他檔案保留）；改到頁面才傳 `index.html`／`style.css`／`app.js`。檔案的 `as` 跟本地相對路徑相同。
- HTML、CSS、JS、文字內容各自分檔，不要把內容或樣式塞回 index.html。
- 舊的 Claude Docs 文件（https://claude.ai/artifact/VPmMaHuQCDsKG7sePrsfCL）已不再使用。

## 篇章結構（照 ctext 拆分）

來源：https://ctext.org/mengzi/zh 。14 篇依下表順序，表中 # 就是檔名的篇序。一頁一章。

| # | 篇名 | ctext 網址 |
|---|---|---|
| 1 | 梁惠王上 | https://ctext.org/mengzi/liang-hui-wang-i/zh |
| 2 | 梁惠王下 | https://ctext.org/mengzi/liang-hui-wang-ii/zh |
| 3 | 公孫丑上 | https://ctext.org/mengzi/gong-sun-chou-i/zh |
| 4 | 公孫丑下 | https://ctext.org/mengzi/gong-sun-chou-ii/zh |
| 5 | 滕文公上 | https://ctext.org/mengzi/teng-wen-gong-i/zh |
| 6 | 滕文公下 | https://ctext.org/mengzi/teng-wen-gong-ii/zh |
| 7 | 離婁上 | https://ctext.org/mengzi/li-lou-i/zh |
| 8 | 離婁下 | https://ctext.org/mengzi/li-lou-ii/zh |
| 9 | 萬章上 | https://ctext.org/mengzi/wan-zhang-i/zh |
| 10 | 萬章下 | https://ctext.org/mengzi/wan-zhang-ii/zh |
| 11 | 告子上 | https://ctext.org/mengzi/gaozi-i/zh |
| 12 | 告子下 | https://ctext.org/mengzi/gaozi-ii/zh |
| 13 | 盡心上 | https://ctext.org/mengzi/jin-xin-i/zh |
| 14 | 盡心下 | https://ctext.org/mengzi/jin-xin-ii/zh |

ctext 每篇頁面的層級：

- **章**：左側有章號（1、2、3…），每篇重新編號。
- **段**：一章分成好幾段，每段是頁面上的一列 `tr[id^=n]`，例如 `n1604`、`n12230`。每段都有一個「打開字典」連結，指向 `dictionary.pl?if=gb&id=<段號>`。
- 每段中文下面接一列英文翻譯。**英文不要**，只取中文那列（有「打開字典」連結的就是中文列）。

## 每段的資料來源

1. **原文**：從 ctext 篇頁照抄，用繁體，標點照 ctext，不要憑記憶打。
2. **讀音和字義**：打開該段的字典頁 `https://ctext.org/dictionary.pl?if=gb&id=<段號>`。頁面上的每個詞是 `a.tn`，hover 出現的內容已經在 DOM 裡（隱藏的 `span > div`）：
   - `<b>` 裡是拼音和注音（例：`hé ㄏㄜˊ`）
   - `<b>` 後面是這個詞**在這句話裡**的義項（例：`(4) 何故，爲什麽。`），中英並列時只取中文
   - 用 `textContent` 讀，`innerText` 會是空的（元素被隱藏）
   - JS 回傳結果不要帶 `href`，含 query string 的內容會被 Chrome 擴充功能擋掉
   - 一定要 navigate 到字典頁再讀；用 `fetch()` 抓下來的 HTML 裡沒有 hover 內容

可直接用的 JS（在 ctext 頁面用 `javascript_tool` 執行）：

```js
// 篇頁：列出第 N 章的段號和原文（N 是篇內章序，跟檔名一致；ctext 標的章號是跨篇累計的，不要用）
const N=3;const rows=[...document.querySelectorAll('tr[id^=n]')].filter(tr=>tr.textContent.includes('打開字典'));const out=[];let ch=0;for(const tr of rows){const tds=[...tr.querySelectorAll('td')];const m=tds[0].textContent.trim().match(/^(\d+)/);if(m)ch++;if(ch===N)out.push(tr.id+' | '+tds[tds.length-1].textContent.trim());if(ch>N)break}out.join('\n')

// 字典頁：每個詞的注音和義項（只取注音，去掉拼音）
[...document.querySelectorAll('a.tn')].map(a=>{const div=a.querySelector('span div, div');const b=div&&div.querySelector('b');const w=[...a.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();if(!div)return w;return w+'【'+(b?b.textContent.trim().replace(/^[a-zà-ǜüǖǘǚ\s]+/,''):'')+'】'+div.textContent.replace(b?b.textContent:'','').trim().slice(0,70)}).join('\n')
```
3. **教育部《重編國語辭典修訂本》**（https://dict.revised.moe.edu.tw/search.jsp?md=1）：ctext 字典的讀音不一定齊全（例：「於牣魚躍」的「於」ctext 只有 ㄩˊ，教育部有嘆詞 ㄨ）。原文裡**每一個標了注音的字**，以及每個古今義不同的難字，都要查教育部辭典，不論多有把握；ctext 只有英文解釋、或 ctext 的讀音／義項跟上下文對不上時也要查。查教育部辭典列出的所有讀音和義項，依上下文選出這句用的那一個，決定注音和解釋。ctext 字典的英文義項也一起參考（英文常比較貼近這句的用法，也可能只給本義，例：「攻」英文是 attack，這裡其實是動手做），三者對照後寫解釋。教育部辭典常有引這一句的詞條（例：「濯濯」「鶴鶴」「經始」），有的話以那條為準。查詢方式：在辭典頁面用 JS `fetch('search.jsp?md=1&word=<字>')`，從結果列的 `dictView` 連結再 fetch 詞條，讀 `article` 的文字（回傳內容不要帶網址）。用 Claude in Chrome 開新分頁查，查完關掉。
4. **朱熹《孟子集注》**（ctext「四書章句集注」，例：梁惠王上 https://ctext.org/si-shu-zhang-ju-ji-zhu/liang-hui-wang-zhang-ju-shang/zh ）：兩本字典查完仍不確定的讀音或字義，以集注為準。集注的反切（例：「勝，音升」「數，音促」）和字義（例：「檢，制也」）都可參考。集注和教育部辭典的讀音衝突時，原文注音用教育部的，難字解釋把兩種讀音和意思都寫上（例：`畜（ㄒㄩˋ）：飼養。朱熹集注讀 ㄔㄨˋ（敕六反），意思一樣是飼養。`）。教育部辭典沒有收這句用的義項、ctext 的讀音又跟集注不同時，讀音照集注（例：「願比死者一洒之」的「比」，ctext ㄅㄧˇ、集注「必二反」，標 ㄅㄧˋ）。
5. 字典和集注都查過仍拿不準的，在對話中列出來給我確認，不要自己猜。

用 Claude in Chrome 讀 ctext，開新分頁、讀完關掉。

## 每章的格式

- 每段一個 `paras` 項目：`orig` 原文（含注音）、`trans` 白話、`notes` 難字清單（沒有就空陣列）。
- 頁面自動用顏色區分原文和白話，不加「原文」「白話」標籤，不放 ctext 連結。
- 難字一項一句，例：`叟（ㄙㄡˇ）：對老人家的尊稱，老先生。`

## 難字的判斷

符合任一條就算難字：

- **破音字**：這裡的讀音不是最常見的讀音。例：「王」當動詞「稱王」讀 ㄨㄤˋ；「有」通「又」（數字之間，如「十有五」）讀 ㄧㄡˋ。
- **罕用字**：現代日常幾乎不用的字，例：叟、莩、彘。
- **古今義不同**：字認得，但這裡的意思跟現代不一樣，例：「走」是跑、「去」是離開。這類只寫解釋，不標注音。

標法：

- 原文裡，在該字後面直接加全形括號注音：`叟（ㄙㄡˇ）`。只標注音，不標拼音。頁面會自動把「字（注音）」排成字右邊的直式小注音（聲調在右側），所以括號一定緊接在被注的那一個字後面，括號裡只放一個字的注音、不加空格。
- 同一章裡同一個字同樣讀音，只在第一次出現時標。例外：同一個字在附近有不同讀音、容易混淆時，每個都標（例：「度（ㄉㄨˋ），然後知長短……王請度（ㄉㄨㄛˋ）之」，即使「度之」的讀音前面「忖度（ㄉㄨㄛˋ）」已標過）。
- 「難字」清單的解釋用自己的話寫成一句白話，內容依「每段的資料來源」第 2～4 點（ctext 中英義項＋教育部辭典＋朱熹集注＋上下文）決定。

## 翻譯原則

- 用現代台灣口語，像講給朋友聽，不要文謅謅；用台灣用語（例：「這樣」不寫「這般」）。
- 意思要準，依兩本字典的義項和上下文；口語化不能改掉原意或加入原文沒有的論點。
- 可以照傳統注解補上讓現代人看得懂的背景（例：「狗彘食人食」寫成「有錢人家的狗和豬吃人的糧食」），但不要加進新的論點。
- 人名、國名、官名保留原文，第一次出現可加簡短說明，例：「梁惠王（魏國國君）」。
- 對話照原文的說話者轉換，用「」標出誰說的話。
- 不放英文。

## 執行流程

1. **一次只做一章**：只讀這一章的原文和字典、只寫這一章，專注把這一章做到最好，不要一次抓好幾章的資料。
2. 每次開工先看 `chapters/` 有哪些章，從下一章接著做（照篇序、章序）。
3. 這章寫完就 build 並發布，在對話中列出這章所有「拿不準」的地方（字典和上下文對不上、讀音有疑問），等我確認。
   回報時，每個標了注音的字都附一行查證結果，格式：`字（注音）：教育部 ✓／✗（沒收這個義項）｜集注：…｜ctext：…`。沒查到教育部的，不能 build 和發布。
4. 這章確認後，commit 一次（例：`feat: add Liang Hui Wang I chapter 3`）並 `git push`，再開始下一章。

目前進度：看 `chapters/` 和 git log，從最後一章的下一章接著做。

## Git commit

commit 規則：

- 格式 `type: subject`，空一行接 body；本專案沒有 Jira，不加 ticket 編號。
- type 只能是 feat、fix、docs、style、refactor、test、chore 其中一個。
- subject：英文、50 字元內、現在式動詞開頭、首字小寫、結尾不加句號。
- body：每行 72 字元內，可用條列，寫原因和細節。
- 不加 `Co-Authored-By` 或任何署名 trailer。
- 一個 commit 只做一件事，不相關的改動分開 commit。
