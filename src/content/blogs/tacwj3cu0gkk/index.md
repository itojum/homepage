---
title: "RubyWorld Conference 2026 登壇・参加レポート"
description: "島根県松江市で開催されたRubyWorld Conference 2026に参加・登壇しました。基調講演や表彰式の感想、PicoRuby.wasmでDXRubyゲームをブラウザへ移植した話、地元で登壇した経験を振り返ります。"
publishedAt: 2026-12-12
eyecatch: ./speaker_nameplate.png
# category: 技術
tags: []
---

こんにちは。いとじゅんです。
2026年12月3-4日に島根県松江市で開催されたRubyWorld Conference 2026に参加・登壇してきました。

https://2026.rubyworld-conf.org/ja/

RubyWorld Conferenceは松江市で毎年開催されているRubyのビジネスカンファレンスです。セッションだけでなく、Ruby PrizeやRuby biz Grand prixなどの独特な催しが行われていました。
本ブログでは、RubyWorld Conference 2026の様子や登壇してみた感想などをお届けします。

![RubyWorld Conference 2026の看板の写真](./rubyworld.png)

## Day0

Day0では、登壇者やスポンサーの皆さんで集まって交流するWelcome Partyが開催されました。
バスに揺られて宍道湖の畔の結婚式場で催されました。
出た料理はとても美味しかったです。また、大学の同期の直属の上司の方とたまたまお話しするという珍しい経験もしました。
Partyの余興としてこれまでのRubyWorld Conferenceの歴史を振り返るビデオが流れていて、マジで結婚式みたいだなとか歴史だなぁと思いました。

![Welcome Partyの様子](./welcome.png)

## Day1

### 基調講演: Ruby Startups Today (Irina Nazarova san)

Day1の基調講演では、Rubyを選択した創業者の声やAI的な視点、エコシステムなどから、Rubyの未来についてお話しされていました。
スタートアップのグロース速度を維持するために「設定より規約」を重視するRailsがマッチするという話があり、確かにと思いました。それぞれが技術的な思想を持ったシニアエンジニアが集まった時に、他の言語やフレームワークを使うと立ち上がりが遅くなることがあると学びました。

https://2026.rubyworld-conf.org/ja/program/sessions/session-01/

### Ruby City MATSUE 20周年特別企画

Ruby City MATSUEが生まれた背景やこれまでの取り組みなどをMatzと松江市長がお話しするトークセッションでした。
Rubyの作者が松江にいると知って、観光資源化しようとした職員のファインプレーにより、Matzへコンタクトを取ったというのが、市にボトムアップ的な文化がありそうで好感が持てました。Matzがその話を聞いて、「正気か？」と仰ったと言っておられて笑いました。

### Ruby biz Grand prix 2026 表彰式

Ruby biz Grand prixとは、Rubyを使ったサービスの中から秀でたビジネス事例を表彰するイベントです。ここではその表彰式がありました。
この表彰式は、あまりにも荘厳な雰囲気の式でした。ガチのアナウンサーの方の生ナレーションが聞けて感動していました。

![Ruby biz Grand prix 2026の様子](./biz_grandprix.png)

ビジネスカンファレンスらしいイベントで新鮮な雰囲気を楽しめました。Rubyをどう使っているという話はもちろん、ビジネス事例を知ること自体もとても面白かったです。弊社ももう一回出さないかなー。

https://rubybiz.jp/

## Day2

### 基調講演: エクストリームバイブコーディング

タイトルでもう笑ってしまいました。RubyKaigiで発表しておられたSpinelがここ半年で大量のPRやIssueが来て、それをどう捌いているかの話がありました。人間のレビューはもちろん追いつかないので、仕組みや簡単なルールベースで取り込むかを判断しているらしく、実業務でも取り入れたい話がありました。

また、ソフトウェア開発経験がある人の方がバイブコーディングの成功率が高いと仰っていて、じゃあその開発経験を積む前の私たちの世代には厳しいよなぁと思っていました。

Rubyコミッターに「こういうのが欲しい」と言ったら作ってきてくれるのを15年やってきたので、バイブコーディング歴15年とおっしゃられていました草

https://2026.rubyworld-conf.org/ja/program/sessions/session-06/

### 登壇: Ruby合宿のDXRubyゲームをブラウザへ —— PicoRuby.wasmでゲーム実行環境を作り直す

![スピーカー名札の写真](./speaker_nameplate.png)

私は「Ruby合宿のDXRubyゲームをブラウザへ」というタイトルで登壇させていただきました。ここではその内容や感想に触れられたらと思います。

まず、背景情報として、私は島根県出雲市生まれ、鳥取県米子市育ちです。その縁あって、学生時代にRuby合宿というイベントに参加し、チームでゲームを作りました。[Ruby合宿についてはこちら](https://www.rubycamp.jp/)

そんなゲームをブラウザゲームとしてPicoRuby.wasmで移植した話をしました。
移植には、DXRubyの同じIFを持った[picodx](https://github.com/itojum/picodx)というライブラリを自作し使用しました。

登壇後に結構質問をいただいたこととして、「発表ではあまり言及していなかったけど、ブラウザに移植する方は難しくなかったの？」というものがありました。picodxはあくまで、DXRubyと同じIFを持っているだけなので、中身としてはただのCanvasなどのDOM操作と制御をしているだけのライブラリです。なので、DirectXやDXRubyの中身自体とは関係なく移植ができたのでそこは問題ではなかったです。

登壇した感想ですが、めちゃくちゃ緊張したものの、地元のカンファレンスで登壇させていただき大変光栄でした！過去一緊張したので、LTをするくらいの緊張感でセッション登壇できるようになりたいなぁと思い、経験を積むしかないので引き続きやっていきが高まりました。そして、RubyWorld Conferenceという場で、私とRubyを出会わせてくれたRuby合宿や島根県にお礼を言えてよかったです。

https://x.com/smarthr_dev/status/2128708306139320702?a=HL7KGCsgR11rjSEoao8&s=20

資料はこちら
https://speakerdeck.com/itojum/ruby-gasshuku-no-gemu-o-he-rubyworldconference2026

## おわりに

まずは、RubyWorld Conferenceを開催してくださった運営の皆さま、登壇者の皆さま、参加者の皆さま、ありがとうございました！登壇者の皆さまに自分も含まれてるの感無量ですね。

RubyWorld Conferenceの参加は去年に引き続き二回目でしたが、多くの人とお話しできたり、噂の佐香ややおでん電車に行けたので、去年の何倍も楽しめました！また、来年以降も継続的に参加していきたいです！

ではまた。

![しまねっことおまっちぇと写真撮ったやつ](./shimanekko.png)
