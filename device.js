function detectarDispositivo() {
    const largura = window.innerWidth;
    const ua = navigator.userAgent || "";
    const temTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;

    const ehCelularUA = /Android.*Mobile|iPhone|iPod|Windows Phone|BlackBerry/i.test(ua);
    const ehTabletUA =
        /iPad|Tablet|PlayBook|Silk/i.test(ua) ||
        (/Android/i.test(ua) && !/Mobile/i.test(ua)) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    if (largura < 768 || (ehCelularUA && largura < 920)) {
        return "mobile";
    }

    if (ehTabletUA || (temTouch && largura <= 1180) || (largura >= 768 && largura < 992)) {
        return "tablet";
    }

    return "desktop";
}

function aplicarAjustesDispositivo() {
    const dispositivo = detectarDispositivo();
    const orientacao = window.innerHeight >= window.innerWidth ? "portrait" : "landscape";

    document.documentElement.dataset.device = dispositivo;
    document.documentElement.dataset.orientation = orientacao;

    const rotulos = {
        mobile: "Celular",
        tablet: "Tablet",
        desktop: "Desktop",
    };

    const ehTouchGrande = dispositivo === "mobile" || dispositivo === "tablet";

    ["Nome", "Serie"].forEach((campoId) => {
        const campo = document.getElementById(campoId);
        if (campo) {
            campo.classList.toggle("form-control-lg", ehTouchGrande);
        }
    });

    const btnSalvar = document.getElementById("Mandar");
    if (btnSalvar) {
        btnSalvar.classList.toggle("btn-lg", dispositivo === "mobile");
        btnSalvar.classList.toggle("w-100", dispositivo === "mobile");
    }

    const btnAdicionar = document.getElementById("botao");
    if (btnAdicionar) {
        btnAdicionar.classList.toggle("btn-sm", dispositivo === "mobile");
    }
}

window.AppDevice = {
    detectarDispositivo,
    aplicarAjustesDispositivo,
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", aplicarAjustesDispositivo);
} else {
    aplicarAjustesDispositivo();
}
window.addEventListener("resize", aplicarAjustesDispositivo);
window.addEventListener("orientationchange", aplicarAjustesDispositivo);
