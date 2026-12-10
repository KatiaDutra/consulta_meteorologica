// =========================================================
// Interpretação dos dados do tempo
// Funções que só transformam valores, sem acessar a tela.
// =========================================================

// Tabela de códigos meteorológicos WMO (documentação da Open-Meteo)
const CODIGOS_TEMPO = {
	0: 'Céu limpo',
	1: 'Predominantemente limpo',
	2: 'Parcialmente nublado',
	3: 'Nublado',
	45: 'Nevoeiro',
	48: 'Nevoeiro com geada',
	51: 'Garoa fraca',
	53: 'Garoa moderada',
	55: 'Garoa intensa',
	56: 'Garoa congelante fraca',
	57: 'Garoa congelante intensa',
	61: 'Chuva fraca',
	63: 'Chuva moderada',
	65: 'Chuva forte',
	66: 'Chuva congelante fraca',
	67: 'Chuva congelante forte',
	71: 'Neve fraca',
	73: 'Neve moderada',
	75: 'Neve forte',
	77: 'Grãos de neve',
	80: 'Pancadas de chuva fracas',
	81: 'Pancadas de chuva moderadas',
	82: 'Pancadas de chuva violentas',
	85: 'Pancadas de neve fracas',
	86: 'Pancadas de neve fortes',
	95: 'Trovoada',
	96: 'Trovoada com granizo fraco',
	99: 'Trovoada com granizo forte'
};

// Converte o código numérico em uma descrição legível
function descreverCodigo(codigo) {
	if (codigo === null || codigo === undefined) {
		return 'Condição não informada';
	}
	return CODIGOS_TEMPO[codigo] || `Condição desconhecida (código ${codigo})`;
}

// Agrupa os códigos WMO em "climas" para escolher cor e ícone.
// ehDia: false quando já é noite na cidade (campo is_day da API)
function classificarTempo(codigo, ehDia) {
	if (codigo === null || codigo === undefined) {
		return { grupo: null, icone: '🌡️' };
	}
	if (codigo <= 1) {
		return ehDia ? { grupo: 'sol', icone: codigo === 0 ? '☀️' : '🌤️' } : { grupo: 'noite', icone: '🌙' };
	}
	if (codigo <= 3) {
		return ehDia ? { grupo: 'nuvens', icone: codigo === 2 ? '⛅' : '☁️' } : { grupo: 'noite', icone: '☁️' };
	}
	if (codigo === 45 || codigo === 48) {
		return { grupo: 'nevoeiro', icone: '🌫️' };
	}
	if (codigo >= 51 && codigo <= 57) {
		return { grupo: 'chuva', icone: '🌦️' };
	}
	if ((codigo >= 61 && codigo <= 67) || (codigo >= 80 && codigo <= 82)) {
		return { grupo: 'chuva', icone: '🌧️' };
	}
	if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) {
		return { grupo: 'neve', icone: '❄️' };
	}
	if (codigo >= 95) {
		return { grupo: 'tempestade', icone: '⛈️' };
	}
	return { grupo: null, icone: '🌡️' };
}

// Formata um número com unidade; se o valor não veio da API, avisa
function formatarValor(valor, unidade) {
	if (typeof valor !== 'number' || Number.isNaN(valor)) {
		return 'Não informado';
	}
	const numero = Math.round(valor).toLocaleString('pt-BR');
	return unidade ? `${numero} ${unidade}` : numero;
}

// Converte "2026-10-27" em "Hoje, 27/10" ou "Qua., 28/10".
// dataDeHoje é a data atual NA CIDADE consultada (ex.: "2026-10-27"):
// em Tóquio já pode ser amanhã enquanto ainda é hoje no Brasil.
function formatarData(textoData, dataDeHoje) {
	// Montamos a data com ano, mês e dia para evitar o fuso UTC,
	// que faria a data aparecer um dia antes no Brasil
	const [ano, mes, dia] = textoData.split('-').map(Number);
	const data = new Date(ano, mes - 1, dia);
	const diaMes = data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

	if (textoData === dataDeHoje) {
		return `Hoje, ${diaMes}`;
	}

	const semana = data.toLocaleDateString('pt-BR', { weekday: 'short' });
	return `${semana.charAt(0).toUpperCase()}${semana.slice(1)}, ${diaMes}`;
}
