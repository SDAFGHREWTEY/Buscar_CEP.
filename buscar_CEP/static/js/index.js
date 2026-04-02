document.addEventListener("DOMContentLoaded", () => {});
const cepInput = document.getElementById("cep-input");
const searchBtn = document.getElementById("search-btn");
const btnText = searchBtn.querySelector("span");
const loader = document.getElementById("loader");
const resultContainer = document.getElementById("result-container");
const errorMessage = document.getElementById("error-message");

const resCep = document.getElementById("res-cep");
const resStreet = document.getElementById("res-street");
const resNeighborhood = document.getElementById("res-neighborhood");
const resCity = document.getElementById("res-city");
const resState = document.getElementById("res-uf");
const resComplement = document.getElementById("res-complement");
const resIbge = document.getElementById("res-ibge");
const sourceBadge = document.getElementById("source-badge");



cepInput.addEventListener("input", (elemento) => {
    let valor = elemento.target.value.replace(/\D/g, "");
    if (valor.length > 5) {
        valor = valor.slice(0, 5) + "-" + valor.slice(5, 8);
    }
    elemento.target.value = valor;
});

function displayResult(result) {
    const data = result.data;
    const source = result.source;

    resCep.textContent = data.cep.replace(/(\d{5})(\d{3})/, "$1-$2");
    resStreet.textContent = data.rua || "N/A";
    resNeighborhood.textContent = data.bairro || "N/A";
    resCity.textContent = data.cidade || "N/A";
    resState.textContent = data.estado || "N/A";
    resComplement.textContent = data.complemento || "N/A";
    resIbge.textContent = data.ibge || "N/A";
    sourceBadge.textContent = source === "local_bd" ? "Banco de Dados Local" : "API EXTERNA";
    sourceBadge.className = "badge " + (source === "local_bd" ? "badge-local" : "badge-api");

    resultContainer.classList.remove("hidden");
}

const searchCep = async () => {
    const cep = cepInput.value.replace(/\D/g, "");
    if (cep.length !== 8) {
        showError("Por favor, insira um CEP válido.");
        return;
    }

    setLoading(true);
    hideError();
    resultContainer.classList.add("hidden");

    try {
        const response = await fetch(`/api/consulta/${cep}`);
        
        // Verifica se a resposta foi bem sucedida antes de converter para JSON
        if (response.ok) {
            const result = await response.json();
            displayResult(result);
        } else {
            // Se for 404, 500, etc., cai aqui sem quebrar o código tentando ler HTML como JSON
            showError("CEP não encontrado.");
        }
    } catch (error) {
        showError("Erro ao buscar o CEP.");
        console.error(error);
    } finally {
        setLoading(false);
    }
};

function setLoading(isLoading) {
    if (isLoading) {
        btnText.classList.add('hidden');
        loader.style.display = 'block';
        searchBtn.disabled = true;
    } else {
        btnText.classList.remove('hidden');
        loader.style.display = 'none';
        searchBtn.disabled = false;
    }
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
}

function hideError() {
    errorMessage.classList.add("hidden");
}

searchBtn.addEventListener("click", searchCep);

cepInput.addEventListener("keypress", (ev) => {
    if (ev.key === "Enter") {
        searchCep();
    }
});
