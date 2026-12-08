let piUser = null;
let accessToken = null;
let piInitialized = false;

function getPiSdk() {
    return typeof window !== "undefined" && window.Pi ? window.Pi : null;
}

async function initPi() {
    try {
        const Pi = getPiSdk();
        if (!Pi || typeof Pi.init !== "function") {
            console.warn("Pi SDK not available outside Pi Browser");
            return;
        }

        await Pi.init({
            version: "2.0",
            sandbox: false
        });

        piInitialized = true;
        console.log("Pi SDK Ready on Mainnet");
    } catch (error) {
        console.error("Pi SDK Error:", error);
    }
}

window.addEventListener("load", initPi);

function onIncompletePaymentFound(payment) {
    console.warn("Incomplete Pi payment found:", payment);
}

window.authenticatePiMainnet = async function () {
    const Pi = getPiSdk();
    if (!Pi || typeof Pi.authenticate !== "function") {
        throw new Error("يرجى فتح التطبيق من داخل Pi Browser");
    }

    if (!piInitialized && typeof Pi.init === "function") {
        await Pi.init({
            version: "2.0",
            sandbox: false
        });
        piInitialized = true;
    }

    const auth = await Pi.authenticate(["username", "payments"], onIncompletePaymentFound);
    if (!auth || !auth.user) {
        throw new Error("لم يتم استرجاع بيانات حساب Pi");
    }

    piUser = auth.user;
    accessToken = auth.accessToken || null;

    if (accessToken) {
        try {
            const response = await fetch("/api/auth", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    accessToken: accessToken
                })
            });

            if (response.ok) {
                const result = await response.json().catch(() => null);
                if (result && result.success && result.user && result.user.uid) {
                    localStorage.setItem("piUid", result.user.uid);
                }
            }
        } catch (err) {
            console.warn("Auth verification warning:", err);
        }
    }

    localStorage.setItem("piUser", piUser.username);

    const userEl = document.getElementById("piUser");
    if (userEl) {
        userEl.textContent = "مرحباً @" + piUser.username;
    }

    const headerUserEl = document.getElementById("headerUserLabel");
    if (headerUserEl) {
        headerUserEl.textContent = "@" + piUser.username;
    }

    return piUser;
};

window.loginAndEnter = async function () {
    try {
        await window.authenticatePiMainnet();
        if (typeof window.enterApp === "function") {
            window.enterApp();
        }
    } catch (error) {
        console.error(error);
        alert(error && error.message ? error.message : "فشل التحقق من حساب Pi");
    }
};

window.getPiUser = function () {
    return piUser;
};

window.getAccessToken = function () {
    return accessToken;
};
