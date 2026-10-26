const rows = `
芙卡洛斯|Focalors|フォカロルス|Focalors
网页宠物|Pet companion|ウェブペット|Web-Begleiter
打开宠物|Open pet|ペットを表示|Begleiter öffnen
关闭宠物|Close pet|ペットを閉じる|Begleiter schließen
收起宠物|Hide pet|ペットをしまう|Begleiter ausblenden
网页宠物实验室|Pet companion lab|ウェブペット実験室|Begleiter-Labor
小小舞台|A little stage|小さな舞台|Eine kleine Bühne
选择宠物|Choose a pet|ペットを選択|Begleiter wählen
拖动宠物（方向键移动）|Drag pet (arrow keys to move)|ペットを移動（矢印キー対応）|Begleiter ziehen (Pfeiltasten zum Bewegen)
拖动或轻点抚摸宠物|Drag or tap to pet|ドラッグで移動・タップでなでる|Ziehen oder zum Streicheln antippen
正在邀请宠物登场…|Inviting your companion…|ペットを招待中…|Dein Begleiter kommt…
宠物加载失败或浏览器不支持 WebGL2；申请功能不受影响。|Pet could not load or WebGL2 is unavailable. Your planner is unaffected.|読み込みに失敗、またはWebGL2非対応です。出願機能には影響しません。|Begleiter konnte nicht geladen werden oder WebGL2 fehlt. Dein Planer bleibt nutzbar.
重新邀请|Invite again|再度招待|Erneut einladen
宠物互动|Pet interactions|ペットとのふれあい|Begleiter-Aktionen
摸摸头|Head pats|頭をなでる|Streicheln
跳支舞|Dance|踊って|Tanzen
下午茶|Tea time|ティータイム|Teezeit
为你鼓掌|Cheer for you|あなたに拍手|Applaus für dich
拖动角色或标题可移动|Drag character or title to move|キャラや見出しをドラッグして移動|Figur oder Titel zum Bewegen ziehen
休息一下|Take a break|ひと休み|Pause machen
已启用减少动态：动作以静态姿态展示。|Reduced motion is on: actions use still poses.|動きを減らす設定：静止ポーズで表示。|Reduzierte Bewegung: Aktionen als Standposen.
关于这位伙伴|About this companion|この仲間について|Über diesen Begleiter
角色／原模型：HoYoverse；模型编辑：给你柠檬椰果养乐多你会跟我玩吗。|Character/original model: HoYoverse. Model edit: 给你柠檬椰果养乐多你会跟我玩吗.|キャラクター・原モデル：HoYoverse。モデル編集：给你柠檬椰果养乐多你会跟我玩吗。|Figur/Originalmodell: HoYoverse. Modellbearbeitung: 给你柠檬椰果养乐多你会跟我玩吗.
舞步参考《罪人的终幕》，为实验编排，并非原版动作或官方产品；无音乐。仅保存本机宠物偏好，不读取申请数据。|Experimental choreography inspired by “A Sinner's Finale”, not original game motion or an official product. No music. Only local pet preferences are stored; no application data is read.|「罪人の円舞曲」の終幕を参考にした実験用振付です。原作モーション・公式製品ではなく、音楽はありません。端末内のペット設定のみ保存し、出願データは読みません。|Experimentelle Choreografie nach „Das Finale einer Sünderin“, keine Originalbewegungen und kein offizielles Produkt. Ohne Musik. Nur lokale Begleiter-Einstellungen; kein Zugriff auf Bewerbungsdaten.
聚光灯就位！今天的主角，可是你哦。|Spotlights ready! You're today's leading star.|スポットライト準備完了！今日の主役はあなたよ。|Scheinwerfer an! Heute bist du der Star.
不必一直扮演坚强，休息一会儿也没关系。|You don't have to play the strong one all the time. A little rest is fine.|いつも強い役を演じなくてもいいの。少し休んでも大丈夫。|Du musst nicht immer stark sein. Eine kleine Pause ist völlig in Ordnung.
哼，谢幕前可不许弄乱我的发型……再摸一下也不是不行。|Hmph, don't ruin my hair before the curtain call… Well, one more pat is fine.|ふん、カーテンコール前に髪を乱さないで……もう一度くらいならいいけど。|Hmpf, vor dem Schlussapplaus nicht meine Frisur zerzausen… Na gut, noch einmal geht.
这份温柔，我就郑重收下啦。|I'll treasure this little kindness.|この優しさ、大切に受け取るわ。|Diese kleine Freundlichkeit bewahre ich mir.
那么，请欣赏这一支属于我们的谢幕圆舞曲。|Then, enjoy our little curtain-call waltz.|それでは、私たちのカーテンコールのワルツをどうぞ。|Dann genieße unseren kleinen Walzer zum Schlussapplaus.
蛋糕？咳，我只是替你认真品鉴一下！|Cake? Ahem, I'm only taste-testing it for you!|ケーキ？こほん、あなたのために味見しているだけよ！|Kuchen? Ähem, ich koste ihn nur gewissenhaft für dich!
下午茶时间到！努力之后，也要有一点甜。|Tea time! A little sweetness belongs after hard work.|ティータイムよ！頑張った後は甘いものも必要ね。|Teezeit! Nach all der Mühe darf es etwas Süßes sein.
听见掌声了吗？今天的你，也完成了很棒的一幕。|Hear the applause? You played a wonderful scene today.|拍手が聞こえる？今日のあなたも素敵な一幕を演じたわ。|Hörst du den Applaus? Auch du hast heute eine wunderbare Szene gemeistert.
不必一步到位。下一幕，我们一起慢慢来。|No need to do it all at once. We'll take the next scene together.|一度に全部できなくてもいい。次の幕は一緒にゆっくりね。|Nicht alles auf einmal. Die nächste Szene gehen wir gemeinsam an.
新增可开关、自由拖动的芙卡洛斯3D宠物，支持抚摸、参考圆舞曲、下午茶与鼓励互动。|Added an optional draggable Focalors 3D companion with head pats, an inspired waltz, tea time and encouragement.|表示切替・移動ができるフォカロルスの3Dペットを追加。なでる、参考ワルツ、ティータイム、応援に対応。|Optionaler, frei beweglicher 3D-Begleiter Focalors mit Streicheln, inspiriertem Walzer, Teezeit und Ermutigung.
宠物默认关闭，按需加载；偏好仅存本机，预留其他宠物接口，本版仅供test实验。|Pets default off and load on demand. Preferences stay on this device; a registry supports future pets. This version is test-only.|ペットは初期状態で非表示・必要時のみ読み込み。設定は端末内のみ保存し、他ペットの拡張口も用意。本版はtest実験専用。|Begleiter standardmäßig aus, Laden bei Bedarf. Einstellungen nur lokal, Registrierung für weitere Begleiter vorbereitet. Nur test-Experiment.
`
export const petMessages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').map(line => {
  const [key, en, ja, de] = line.split('|'); return [key, [en, ja, de]]
}))
