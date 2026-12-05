# ai-or-real
AI生成画像と実写画像を見分けるクイズゲーム


## 画像管理
`images/` に画像を追加し、`questions.json` に src と ai（true: AI、false: 実写）を登録します。実写は出典・ライセンスを確認して credit に記録してください。既存の実写は外部参照です。

## アクセス解析（GA4）
測定ID: G-9T566GJB3E。イベント: quiz_start, quiz_answer, quiz_complete, quiz_retry。回答には image_id, question_id, answer_type, actual_type, is_correct、完了には score, correct_count, question_count, duration_seconds, perfect_score を送信します。GA4管理画面で必要なイベントスコープのカスタムディメンション・指標を登録してください。広告向けシグナルは無効です。privacy.html に案内を掲載しています。
