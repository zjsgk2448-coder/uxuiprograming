const serviceName = "스마트 점심 메뉴 추천 서비스";
let isSubscribed = false;
let submitcount = 0;

// --- 다크모드 토글 기능 ---
const themeToggleBtn = document.querySelector("#theme-toggle");

if (themeToggleBtn) {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
        document.body.classList.add("dark-theme");
        themeToggleBtn.textContent = "☀️ 라이트모드";
    }

    themeToggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-theme");
        
        if (document.body.classList.contains("dark-theme")) {
            themeToggleBtn.textContent = "☀️ 라이트모드";
            localStorage.setItem("theme", "dark");
        } else {
            themeToggleBtn.textContent = "🌙 다크모드";
            localStorage.setItem("theme", "light");
        }
    });
}

// --- 이메일 구독 신청 기능 ---
function makesubscribemaessage(email, subscribed) {
    if (subscribed === true) {
        return email + "로 신청이 완료되었습니다.";
    }
    return "이메일을 입력한 뒤 신청해주세요.";
}

const subscribeForm = document.querySelector("#subscribe-form");
const emailInput = document.querySelector("input[name='email']");
const subscribeButton = document.querySelector("#subscribe-button");
const subscribeMessage = document.querySelector("#subscribe-message");

function handleSubscribe(event) {
    event.preventDefault();
    const email = emailInput.value.trim();

    if (email === "") {
        alert("이메일 주소를 입력해주세요!");
        subscribeMessage.textContent = "이메일을 입력한 뒤 신청해주세요.";
        emailInput.focus();
        return;
    }

    isSubscribed = true;
    submitcount += 1;

    subscribeMessage.textContent = makesubscribemaessage(email, isSubscribed);
    subscribeMessage.classList.add("is-success");

    subscribeButton.textContent = "신청 완료";
    subscribeButton.disabled = true;
}

if (subscribeForm) {
    subscribeForm.addEventListener("submit", handleSubscribe);
}

// --- 취향 설정 인라인 영역 및 덮어쓰기 기능 ---
const btnPreference = document.querySelector("#btn-preference");
const preferenceSection = document.querySelector("#preference-section");
const preferenceForm = document.querySelector("#preference-form");
const preferenceResult = document.querySelector("#preference-result");
const resultText = document.querySelector("#result-text");
const btnEditPref = document.querySelector("#btn-edit-pref");

if (btnPreference && preferenceSection) {
    btnPreference.addEventListener("click", () => {
        preferenceSection.style.display = "block";
        preferenceSection.scrollIntoView({ behavior: "smooth" });
    });

    preferenceForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const selectedCategories = Array.from(document.querySelectorAll('input[name="category"]:checked'))
            .map(el => el.value);
        
        const spicyLevel = document.querySelector("#spicy-level").value;

        if (selectedCategories.length === 0) {
            alert("선호하는 카테고리를 최소 1개 이상 선택해주세요!");
            return;
        }

        resultText.innerHTML = `• <strong>선호 카테고리:</strong> ${selectedCategories.join(", ")}<br>• <strong>매운맛:</strong> ${spicyLevel}`;

        preferenceForm.style.display = "none";
        preferenceResult.style.display = "block";

        btnPreference.textContent = "취향 설정 완료 ✔ (수정 가능)";
        btnPreference.style.backgroundColor = "#5c8a67";
    });

    if (btnEditPref) {
        btnEditPref.addEventListener("click", () => {
            preferenceForm.style.display = "block";
            preferenceResult.style.display = "none";
        });
    }
}

// --- 점심 메뉴 월드컵 기능 ---
const btnWorldcup = document.querySelector("#btn-worldcup");
const worldcupSection = document.querySelector("#worldcup-section");
const closeWorldcup = document.querySelector("#close-worldcup");
const worldcupArena = document.querySelector("#worldcup-arena");
const worldcupResult = document.querySelector("#worldcup-result");
const worldcupRoundTitle = document.querySelector("#worldcup-round-title");
const foodName1 = document.querySelector("#food-name-1");
const foodName2 = document.querySelector("#food-name-2");
const winnerText = document.querySelector("#winner-text");
const btnRestartWorldcup = document.querySelector("#btn-restart-worldcup");

const initialFoods = [
    "제육볶음 🍱", "김치찌개 🍲", "돈카츠 🍛", "짜장면 🍜", 
    "짬뽕 🌶️", "초밥 🍣", "파스타 🍝", "햄버거 🍔"
];
let currentCandidates = [];
let nextRoundCandidates = [];
let matchIndex = 0;

if (btnWorldcup && worldcupSection) {
    btnWorldcup.addEventListener("click", () => {
        worldcupSection.style.display = "block";
        worldcupSection.scrollIntoView({ behavior: "smooth" });
        startWorldcup();
    });

    if (closeWorldcup) {
        closeWorldcup.addEventListener("click", () => {
            worldcupSection.style.display = "none";
        });
    }

    if (btnRestartWorldcup) {
        btnRestartWorldcup.addEventListener("click", () => {
            startWorldcup();
        });
    }
}

function startWorldcup() {
    currentCandidates = [...initialFoods].sort(() => Math.random() - 0.5);
    nextRoundCandidates = [];
    matchIndex = 0;
    worldcupArena.style.display = "flex";
    worldcupResult.style.display = "none";
    loadNextMatch();
}

function loadNextMatch() {
    if (matchIndex < currentCandidates.length) {
        let roundName = "";
        if (currentCandidates.length === 8) roundName = "8강";
        else if (currentCandidates.length === 4) roundName = "4강";
        else if (currentCandidates.length === 2) roundName = "결승";

        const totalMatchesInRound = currentCandidates.length / 2;
        const currentMatchNum = (matchIndex / 2) + 1;
        worldcupRoundTitle.textContent = `점심 메뉴 월드컵 (${roundName}) - ${currentMatchNum} / ${totalMatchesInRound} 경기`;

        foodName1.textContent = currentCandidates[matchIndex];
        foodName2.textContent = currentCandidates[matchIndex + 1];
    } else {
        if (nextRoundCandidates.length === 1) {
            worldcupArena.style.display = "none";
            worldcupResult.style.display = "block";
            worldcupRoundTitle.textContent = "🏆 오늘의 점심 메뉴 선정 완료!";
            winnerText.textContent = `${nextRoundCandidates[0]} (으)로 결정되었습니다!`;
        } else {
            currentCandidates = [...nextRoundCandidates];
            nextRoundCandidates = [];
            matchIndex = 0;
            loadNextMatch();
        }
    }
}

function selectFood(choice) {
    const winner = choice === 0 ? currentCandidates[matchIndex] : currentCandidates[matchIndex + 1];
    nextRoundCandidates.push(winner);
    matchIndex += 2;
    loadNextMatch();
}