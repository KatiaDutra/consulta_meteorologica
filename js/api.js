// =========================================================
// Comunicação com a API Open-Meteo
// Este arquivo só busca e confere os dados; não mexe na tela.
// =========================================================

// Endereços das APIs da Open-Meteo
const URL_GEOCODIFICACAO = 'https://geocoding-api.open-meteo.com/v1/search';
const URL_PREVISAO = 'https://api.open-meteo.com/v1/forecast';

// Faz a requisição e devolve o corpo da resposta já convertido em objeto
function obterJson(url) {
	return fetch(url).then(function (resposta) {
		// fetch() não rejeita em erros HTTP (404, 500...), então verificamos "ok"
		if (!resposta.ok) {
			throw new Error(`Erro HTTP ${resposta.status}`);
		}
		return resposta.json(); // converte o corpo da resposta para objeto
	});
}

// Primeira etapa: procura localidades pelo nome e devolve
// só as que vieram com coordenadas válidas
function buscarLocalidades(nome) {
	const parametros = new URLSearchParams({
		name: nome,
		count: 10,
		language: 'pt',
		format: 'json'
	});

	return obterJson(`${URL_GEOCODIFICACAO}?${parametros}`).then(function (dados) {
		// Quando não encontra nada, a API simplesmente não envia "results"
		const resultados = dados.results || [];

		if (!Array.isArray(resultados)) {
			throw new Error('Resposta inesperada da API de geocodificação');
		}

		// Sem coordenadas não é possível consultar o tempo
		return resultados
			.filter(function (resultado) {
				return typeof resultado.latitude === 'number'
					&& typeof resultado.longitude === 'number';
			})
			.map(criarLocal);
	});
}

// Converte um resultado da API em um objeto só com o que a aplicação usa
function criarLocal(resultado) {
	return {
		id: resultado.id,
		nome: resultado.name,
		municipio: resultado.admin2, // pode não existir
		estado: resultado.admin1,    // pode não existir
		pais: resultado.country,     // pode não existir
		latitude: resultado.latitude,
		longitude: resultado.longitude
	};
}

// Segunda etapa: usa as coordenadas da localidade escolhida
// para buscar as condições atuais e a previsão diária
function buscarPrevisao(local) {
	const parametros = new URLSearchParams({
		latitude: local.latitude,
		longitude: local.longitude,
		current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
		daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
		timezone: 'auto', // datas e horários no fuso da cidade
		forecast_days: 5
	});

	return obterJson(`${URL_PREVISAO}?${parametros}`).then(function (dados) {
		if (!dados.current || !dados.daily || !Array.isArray(dados.daily.time)) {
			throw new Error('Resposta inesperada da API de previsão');
		}
		return dados;
	});
}
