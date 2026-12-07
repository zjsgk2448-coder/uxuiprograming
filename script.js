const serviceName = "스마트 점심 메뉴 추천 서비스";
let isSubscribed = false;
let submitCount = 0;

// --- 다크모드 토글 기능 ---
const themeToggleBtn = document.querySelector("#theme-toggle");

function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-theme", isDark);
    if (themeToggleBtn) {
        themeToggleBtn.textContent = isDark ? "☀️ 라이트모드" : "🌙 다크모드";
        themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    }
}

if (themeToggleBtn) {
    const savedTheme = localStorage.getItem("theme") || "light";
    applyTheme(savedTheme);

    themeToggleBtn.addEventListener("click", () => {
        const nextTheme = document.body.classList.contains("dark-theme") ? "light" : "dark";
        localStorage.setItem("theme", nextTheme);
        applyTheme(nextTheme);
    });
}

// --- 이메일 구독 신청 기능 ---
function makeSubscribeMessage(email, subscribed) {
    if (subscribed === true) {
        return `${email}로 ${serviceName} 소식 신청이 완료되었습니다.`;
    }
    return "이메일을 입력한 뒤 신청해주세요.";
}

const subscribeForm = document.querySelector("#subscribe-form");
const emailInput = document.querySelector("input[name='email']");
const subscribeButton = document.querySelector("#subscribe-button");
const subscribeMessage = document.querySelector("#subscribe-message");

function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function resetSubscribeButtonIfEdited() {
    if (isSubscribed && subscribeButton && subscribeButton.disabled) {
        subscribeButton.disabled = false;
        subscribeButton.textContent = "서비스 소식 신청하기";
    }
}

function handleSubscribe(event) {
    event.preventDefault();
    if (!emailInput || !subscribeMessage) return;

    const email = emailInput.value.trim();

    if (email === "") {
        subscribeMessage.textContent = "이메일 주소를 입력해주세요! (예: id@company.com)";
        subscribeMessage.classList.remove("is-success");
        emailInput.focus();
        return;
    }

    if (!isValidEmail(email)) {
        subscribeMessage.textContent = "올바른 이메일 형식이 아닙니다. '@'와 도메인을 확인해주세요.";
        subscribeMessage.classList.remove("is-success");
        emailInput.focus();
        return;
    }

    isSubscribed = true;
    submitCount += 1;

    subscribeMessage.textContent = makeSubscribeMessage(email, isSubscribed);
    subscribeMessage.classList.add("is-success");

    if (subscribeButton) {
        subscribeButton.textContent = "신청 완료";
        subscribeButton.disabled = true;
    }
    emailInput.value = "";
}

if (subscribeForm) {
    subscribeForm.addEventListener("submit", handleSubscribe);
}
if (emailInput) {
    emailInput.addEventListener("input", resetSubscribeButtonIfEdited);
}

// --- 취향 설정 영역 및 덮어쓰기 기능 ---
const btnPreference = document.querySelector("#btn-preference");
const preferenceSection = document.querySelector("#preference-section");
const preferenceForm = document.querySelector("#preference-form");
const preferenceResult = document.querySelector("#preference-result");
const preferenceError = document.querySelector("#preference-error");
const resultText = document.querySelector("#result-text");
const btnEditPref = document.querySelector("#btn-edit-pref");
const closePreference = document.querySelector("#close-preference");
const btnPrefToWorldcup = document.querySelector("#btn-pref-to-worldcup");

let savedPreferences = {
    categories: [],
    spicyLevel: "보통맛"
};

function openPreferenceSection() {
    if (!preferenceSection) return;
    preferenceSection.style.display = "block";
    preferenceSection.scrollIntoView({ behavior: "smooth" });
    if (preferenceError) preferenceError.textContent = "";
    const firstCheckbox = document.querySelector('input[name="category"]');
    if (firstCheckbox) firstCheckbox.focus();
}

if (btnPreference) {
    btnPreference.addEventListener("click", openPreferenceSection);
}

if (closePreference && preferenceSection) {
    closePreference.addEventListener("click", () => {
        preferenceSection.style.display = "none";
        if (btnPreference) btnPreference.focus();
    });
}

if (preferenceForm) {
    preferenceForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const selectedCategories = Array.from(
            document.querySelectorAll('input[name="category"]:checked')
        ).map((el) => el.value);

        const spicySelect = document.querySelector("#spicy-level");
        const spicyLevel = spicySelect ? spicySelect.value : "보통맛";

        if (selectedCategories.length === 0) {
            if (preferenceError) {
                preferenceError.textContent = "선호하는 카테고리를 최소 1개 이상 선택해주세요!";
            }
            const firstCheckbox = document.querySelector('input[name="category"]');
            if (firstCheckbox) firstCheckbox.focus();
            return;
        }

        if (preferenceError) preferenceError.textContent = "";
        savedPreferences = {
            categories: selectedCategories,
            spicyLevel
        };

        if (resultText) {
            resultText.innerHTML = `• <strong>선호 카테고리:</strong> ${selectedCategories.join(", ")}<br>• <strong>매운맛:</strong> ${spicyLevel}`;
        }

        preferenceForm.style.display = "none";
        if (preferenceResult) {
            preferenceResult.style.display = "block";
        }
        if (btnEditPref) {
            btnEditPref.focus();
        }

        if (btnPreference) {
            btnPreference.textContent = "취향 설정 완료 ✔ (수정 가능)";
            btnPreference.style.backgroundColor = "#5c8a67";
        }
    });
}

if (btnEditPref) {
    btnEditPref.addEventListener("click", () => {
        document.querySelectorAll('input[name="category"]').forEach((el) => {
            el.checked = savedPreferences.categories.includes(el.value);
        });
        const spicySelect = document.querySelector("#spicy-level");
        if (spicySelect && savedPreferences.spicyLevel) {
            spicySelect.value = savedPreferences.spicyLevel;
        }
        if (preferenceError) preferenceError.textContent = "";

        if (preferenceResult) preferenceResult.style.display = "none";
        if (preferenceForm) preferenceForm.style.display = "block";

        const firstCheckbox = document.querySelector('input[name="category"]');
        if (firstCheckbox) firstCheckbox.focus();
    });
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
const btnPick1 = document.querySelector("#btn-pick-1");
const btnPick2 = document.querySelector("#btn-pick-2");
const winnerText = document.querySelector("#winner-text");
const btnRestartWorldcup = document.querySelector("#btn-restart-worldcup");
const btnWinnerToReview = document.querySelector("#btn-winner-to-review");
const btnWinnerToPref = document.querySelector("#btn-winner-to-pref");

const foodPoolByCategory = {
    한식: ["제육볶음 🍱", "김치찌개 🍲", "된장찌개 🥣", "비빔밥 🥗"],
    일식: ["돈카츠 🍛", "초밥 🍣", "라멘 🍜", "규동 🍚"],
    중식: ["짜장면 🍜", "짬뽕 🌶️", "마라탕 🍲", "탕수육 🍖"],
    양식: ["파스타 🍝", "햄버거 🍔", "리조또 🍛", "샌드위치 🥪"]
};

const initialFoods = [
    "제육볶음 🍱", "김치찌개 🍲", "돈카츠 🍛", "짜장면 🍜",
    "짬뽕 🌶️", "초밥 🍣", "파스타 🍝", "햄버거 🍔"
];

let currentCandidates = [];
let nextRoundCandidates = [];
let matchIndex = 0;
let lastWinnerFood = "";

function buildWorldcupCandidates() {
    if (savedPreferences.categories.length > 0) {
        const matched = [];
        savedPreferences.categories.forEach((cat) => {
            if (foodPoolByCategory[cat]) {
                matched.push(...foodPoolByCategory[cat]);
            }
        });
        const uniqueMatched = [...new Set(matched)];
        if (uniqueMatched.length >= 8) {
            return uniqueMatched.sort(() => Math.random() - 0.5).slice(0, 8);
        }
        const extras = initialFoods.filter((item) => !uniqueMatched.includes(item));
        return [...uniqueMatched, ...extras].slice(0, 8).sort(() => Math.random() - 0.5);
    }
    return [...initialFoods].sort(() => Math.random() - 0.5);
}

function startWorldcup() {
    if (!worldcupSection) return;
    worldcupSection.style.display = "block";
    currentCandidates = buildWorldcupCandidates();
    nextRoundCandidates = [];
    matchIndex = 0;
    lastWinnerFood = "";
    if (worldcupArena) worldcupArena.style.display = "flex";
    if (worldcupResult) worldcupResult.style.display = "none";
    loadNextMatch();
    if (btnPick1) btnPick1.focus();
}

function loadNextMatch() {
    if (matchIndex < currentCandidates.length) {
        let roundName = `${currentCandidates.length}강`;
        if (currentCandidates.length === 8) roundName = "8강";
        else if (currentCandidates.length === 4) roundName = "4강";
        else if (currentCandidates.length === 2) roundName = "결승";

        const totalMatchesInRound = currentCandidates.length / 2;
        const currentMatchNum = (matchIndex / 2) + 1;

        if (worldcupRoundTitle) {
            worldcupRoundTitle.textContent = `점심 메뉴 월드컵 (${roundName}) - ${currentMatchNum} / ${totalMatchesInRound} 경기`;
        }
        if (foodName1) foodName1.textContent = currentCandidates[matchIndex];
        if (foodName2) foodName2.textContent = currentCandidates[matchIndex + 1];
    } else if (nextRoundCandidates.length === 1) {
        lastWinnerFood = nextRoundCandidates[0];
        if (worldcupArena) worldcupArena.style.display = "none";
        if (worldcupResult) worldcupResult.style.display = "block";
        if (worldcupRoundTitle) {
            worldcupRoundTitle.textContent = "🏆 오늘의 점심 메뉴 선정 완료!";
        }
        if (winnerText) {
            winnerText.textContent = `${lastWinnerFood} (으)로 결정되었습니다!`;
        }
        if (btnRestartWorldcup) {
            btnRestartWorldcup.focus();
        }
    } else {
        currentCandidates = [...nextRoundCandidates];
        nextRoundCandidates = [];
        matchIndex = 0;
        loadNextMatch();
    }
}

function selectFood(choice) {
    if (!currentCandidates[matchIndex] || !currentCandidates[matchIndex + 1]) return;
    const winner = choice === 0 ? currentCandidates[matchIndex] : currentCandidates[matchIndex + 1];
    nextRoundCandidates.push(winner);
    matchIndex += 2;
    loadNextMatch();
}

if (btnPick1) {
    btnPick1.addEventListener("click", () => selectFood(0));
}
if (btnPick2) {
    btnPick2.addEventListener("click", () => selectFood(1));
}

if (btnWorldcup) {
    btnWorldcup.addEventListener("click", () => {
        startWorldcup();
        if (worldcupSection) worldcupSection.scrollIntoView({ behavior: "smooth" });
    });
}

if (btnRestartWorldcup) {
    btnRestartWorldcup.addEventListener("click", () => {
        startWorldcup();
    });
}

if (closeWorldcup && worldcupSection) {
    closeWorldcup.addEventListener("click", () => {
        worldcupSection.style.display = "none";
        if (btnWorldcup) btnWorldcup.focus();
    });
}

if (btnPrefToWorldcup) {
    btnPrefToWorldcup.addEventListener("click", () => {
        startWorldcup();
        if (worldcupSection) worldcupSection.scrollIntoView({ behavior: "smooth" });
    });
}

if (btnWinnerToPref) {
    btnWinnerToPref.addEventListener("click", () => {
        openPreferenceSection();
    });
}

// --- 직장인 맛집 제보 기능 ---
const btnReview = document.querySelector("#btn-review");
const reviewSection = document.querySelector("#review-section");
const reviewForm = document.querySelector("#review-form");
const reviewPlaceInput = document.querySelector("#review-place");
const reviewMenuInput = document.querySelector("#review-menu");
const reviewFeedback = document.querySelector("#review-feedback");
const reviewItems = document.querySelector("#review-items");
const closeReview = document.querySelector("#close-review");

const reviewList = [];

function openReviewSection(prefillMenu = "") {
    if (!reviewSection) return;
    reviewSection.style.display = "block";
    reviewSection.scrollIntoView({ behavior: "smooth" });
    if (prefillMenu && reviewMenuInput) {
        reviewMenuInput.value = `${prefillMenu} 추천! `;
    }
    if (reviewFeedback) reviewFeedback.textContent = "";
    if (reviewPlaceInput) reviewPlaceInput.focus();
}

if (btnReview) {
    btnReview.addEventListener("click", () => openReviewSection());
}

if (btnWinnerToReview) {
    btnWinnerToReview.addEventListener("click", () => {
        openReviewSection(lastWinnerFood);
    });
}

if (closeReview && reviewSection) {
    closeReview.addEventListener("click", () => {
        reviewSection.style.display = "none";
        if (btnReview) btnReview.focus();
    });
}

if (reviewForm) {
    reviewForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!reviewPlaceInput || !reviewMenuInput || !reviewFeedback || !reviewItems) return;

        const place = reviewPlaceInput.value.trim();
        const menu = reviewMenuInput.value.trim();

        if (!place) {
            reviewFeedback.textContent = "식당 이름을 입력해주세요.";
            reviewFeedback.style.color = "#c62828";
            reviewPlaceInput.focus();
            return;
        }
        if (!menu) {
            reviewFeedback.textContent = "추천 메뉴 및 한줄평을 입력해주세요.";
            reviewFeedback.style.color = "#c62828";
            reviewMenuInput.focus();
            return;
        }

        reviewList.unshift({ place, menu });
        reviewFeedback.textContent = `'${place}' 맛집 제보가 등록되었습니다!`;
        reviewFeedback.style.color = "#2e7d32";

        reviewItems.innerHTML = reviewList
            .map((item) => `<li><strong>${item.place}</strong> - ${item.menu}</li>`)
            .join("");

        reviewPlaceInput.value = "";
        reviewMenuInput.value = "";
        reviewPlaceInput.focus();
    });
}

// --- 첫 화면 시작 버튼 연결 ---
const heroStartWorldcup = document.querySelector("#hero-start-worldcup");
if (heroStartWorldcup) {
    heroStartWorldcup.addEventListener("click", (event) => {
        event.preventDefault();
        startWorldcup();
        if (worldcupSection) worldcupSection.scrollIntoView({ behavior: "smooth" });
    });
}

const heroStartPref = document.querySelector("#hero-start-pref");
if (heroStartPref) {
    heroStartPref.addEventListener("click", (event) => {
        event.preventDefault();
        openPreferenceSection();
    });
}
