import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
  getDatabase,
  ref,
  push,
  set,
  onChildAdded,
  remove,
  onChildRemoved,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";
import { GoogleGenerativeAI } from "https://esm.run/@google/generative-ai";

import { auth, db, genAI, model } from "./app.js";
const dbRef = ref(db, "chat");

// ---------------
// 1,Authenticationを設定（匿名）
// ---------------

// ログインを設定
signInAnonymously(auth).catch((error) => {
  console.error("ログイン失敗", error);
});
// ログイン完了
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("ログイン完了");
    console.log("UID", user.uid);
  } else {
    console.log("ログアウト");
  }
});

// ---------------
// 2,Firestore Databaseから情報を取得し、ブラウザ上に表示
// ---------------

const textInput = document.getElementById("text");
const sendButton = document.getElementById("send");

// --- Databaseから情報をリアルタイム取得 ---
onChildAdded(dbRef, (data) => {
  const msg = data.val();

  const resHtmlUser = `
    <div>
      <p>${msg.uname}</p>
      <p>${msg.utext}</p>
    </div>`;
  const resHtmlAI = `
    <div>
      <p>${msg.aname}</p>
      <p>${msg.res}</p>
    </div>`;
  const recHtml = `
    <div>
      <p>${msg.rec1}</p>
      <p>${msg.rec2}</p>
    </div>`;

  document
    .querySelector("#response")
    .insertAdjacentHTML("beforeend", resHtmlUser);
  document
    .querySelector("#response")
    .insertAdjacentHTML("beforeend", resHtmlAI);
  document.querySelector("#recommend").insertAdjacentHTML("beforeend", recHtml);
});

// ---------------
// 3,Gemini AIにリクエスト
// ---------------

// ---- 📤ボタンのクリックイベント ----
sendButton.addEventListener("click", async () => {
  const userText = textInput.value;

  const prompt = `
あなたは友人です。会話をしています。上記の内容について、以下の形式で答えてください。
<response>
【English】
英語で1〜2行回答<br>
【日本語】
日本語で1〜2行回答
</response>

<response>で答えた内容に、あなた自身が返答してください。<recommend_1>と<recommend_2>、２通りの趣向で答えてください。必ず以下の形式で答えてください。

<recommend_1>
【English】
英語で1〜2行回答<br>
【日本語】
日本語で1〜2行回答<br>
</recommend_1>

<recommend_2>
【English】
英語で1〜2行回答<br>
【日本語】
日本語で1〜2行回答
</recommend_2>`;

  const result = await model.generateContent({
    contents: [
      {
        parts: [{ text: userText }, { text: prompt }],
      },
    ],
    generationConfig: {
      maxOutputTokens: 1200,
    },
  });

  const response = result.response.text();
  console.log(response);

  const res = response.match(/<response>([\s\S]*?)<\/response>/)?.[1]?.trim();
  const rec1 = response
    .match(/<recommend_1>([\s\S]*?)<\/recommend_1>/)?.[1]
    ?.trim();
  const rec2 = response
    .match(/<recommend_2>([\s\S]*?)<\/recommend_2>/)?.[1]
    ?.trim();

  console.log("返答:", res);
  console.log("会話案1:", rec1);
  console.log("会話案2:", rec2);

  // Firestore Database に保存
  const msgText = {
    uname: "あなた",
    utext: userText,
    aname: "友人",
    res,
    rec1,
    rec2,
  };

  const newPostRef = push(dbRef);
  set(newPostRef, msgText);
});

// ラーメンはどの味が一番ベストですか？
