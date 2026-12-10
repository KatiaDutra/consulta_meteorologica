// =========================================================
// "Usar minha localização": consulta o tempo do lugar onde
// a pessoa está, usando a Geolocalização do navegador.
// O navegador sempre pede permissão antes de informar a posição.
// =========================================================

const botaoLocalizacao = document.getElementById('botao-localizacao');

// Mensagens para cada motivo de erro da Geolocalização
const ERROS_LOCALIZACAO = {
	1: 'Você não permitiu o acesso à localização. Pesquise a cidade pelo nome.',
	2: 'Não foi possível descobrir sua localização agora. Pesquise a cidade pelo nome.',
	3: 'A localização demorou demais para responder. Tente de novo.'
};

// A Open-Meteo não informa o nome do lugar a partir das coordenadas,
// então a localidade aparece como "Minha localização"
function criarLocalAtual(posicao) {
	return {
		id: 'minha-localizacao',
		nome: 'Minha localização',
		latitude: posicao.coords.latitude,
		longitude: posicao.coords.longitude
	};
}

function usarMinhaLocalizacao() {
	// A Geolocalização só existe em páginas seguras (https ou localhost)
	if (!('geolocation' in navigator) || !window.isSecureContext) {
		atualizarMensagem('Seu navegador não permite usar a localização nesta página. Pesquise a cidade pelo nome.', 'erro');
		return;
	}

	atualizarMensagem('Obtendo sua localização...', 'carregando');
	botaoLocalizacao.disabled = true;

	navigator.geolocation.getCurrentPosition(
		function (posicao) {
			botaoLocalizacao.disabled = false;
			selecionarCidade(criarLocalAtual(posicao), false);
		},
		function (erro) {
			botaoLocalizacao.disabled = false;
			atualizarMensagem(ERROS_LOCALIZACAO[erro.code] || ERROS_LOCALIZACAO[2], 'erro');
		},
		{
			timeout: 10000,          // desiste depois de 10 segundos
			maximumAge: 10 * 60000   // aceita uma posição obtida nos últimos 10 minutos
		}
	);
}

botaoLocalizacao.addEventListener('click', usarMinhaLocalizacao);
