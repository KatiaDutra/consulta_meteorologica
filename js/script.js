// =========================================================
// Tela da aplicação: pesquisa, resultados, painel e previsão.
// Usa as funções de api.js, clima.js, favoritos.js e localizacao.js,
// que são carregados antes deste arquivo no index.html.
// =========================================================

// =========================================================
// Referências aos elementos da página
// =========================================================
const formBusca = document.getElementById('form-busca');
const campoCidade = document.getElementById('campo-cidade');
const botaoBuscar = document.getElementById('botao-buscar');
const mensagem = document.getElementById('mensagem');
const areaResultados = document.getElementById('resultados');
const areaFavoritos = document.getElementById('favoritos');
const areaTempoAtual = document.getElementById('tempo-atual');
const areaPrevisao = document.getElementById('previsao');

// Guarda a localidade escolhida pelo usuário (null = nenhuma ainda)
let cidadeSelecionada = null;

// Última lista de localidades encontradas na pesquisa
let ultimosResultados = [];

// Conta as consultas de clima para ignorar respostas antigas
// (ex.: o usuário clicou em outra cidade antes da primeira responder)
let numeroConsultaAtual = 0;

// Cidade cujos dados estão aparecendo no painel (null = nenhuma)
let cidadeExibida = null;

// =========================================================
// Mensagens de estado
// tipo: 'info', 'carregando', 'sucesso' ou 'erro'
// =========================================================
function atualizarMensagem(texto, tipo) {
	mensagem.textContent = texto;
	// Troca a classe de estado, mantendo a classe base "mensagem"
	mensagem.className = `mensagem mensagem--${tipo}`;
}

// =========================================================
// Pesquisa de cidades
// =========================================================

// Envio do formulário: valida o campo antes de pesquisar
formBusca.addEventListener('submit', function (evento) {
	evento.preventDefault(); // impede o recarregamento da página

	const nome = campoCidade.value.trim(); // remove espaços do início e do fim

	if (nome === '') {
		atualizarMensagem('Digite o nome de uma cidade para pesquisar.', 'erro');
		campoCidade.focus();
		return; // não faz a requisição
	}

	pesquisarCidades(nome);
});

// Consulta a API de geocodificação com o nome informado
function pesquisarCidades(nome) {
	// Limpa resultados antigos e indica o carregamento
	areaResultados.replaceChildren();
	atualizarMensagem(`Procurando localidades para "${nome}"...`, 'carregando');
	botaoBuscar.disabled = true; // evita pesquisas repetidas durante a requisição

	buscarLocalidades(nome)
		.then(function (locais) {
			exibirResultados(locais);

			if (locais.length === 0) {
				atualizarMensagem(`Nenhuma localidade encontrada para "${nome}". Confira a grafia e tente novamente.`, 'info');
			} else {
				atualizarMensagem(`${locais.length} localidade(s) encontrada(s). Selecione a cidade desejada.`, 'sucesso');
			}
		})
		.catch(function (erro) {
			console.error(erro);
			mostrarVazio(areaResultados, 'A pesquisa não pôde ser concluída.');
			atualizarMensagem('Erro ao localizar a cidade. Verifique sua conexão e tente novamente.', 'erro');
		})
		.finally(function () {
			// Executa com sucesso ou erro: libera o botão para nova tentativa
			botaoBuscar.disabled = false;
		});
}

// Monta o texto "município, estado, país" ignorando campos ausentes
function descreverLocal(local) {
	// O município só é mostrado quando for diferente do nome da cidade
	const municipio = local.municipio !== local.nome ? local.municipio : null;
	return [municipio, local.estado, local.pais].filter(Boolean).join(', ');
}

// Texto da região mostrado no painel e nos favoritos. Sem cidade, estado
// e país (caso de "Minha localização"), mostra as coordenadas.
function descreverRegiao(local) {
	return descreverLocal(local)
		|| `Lat. ${local.latitude.toFixed(2)}, long. ${local.longitude.toFixed(2)}`;
}

// Mostra um texto de "vazio" dentro de uma área
function mostrarVazio(area, texto) {
	const paragrafo = document.createElement('p');
	paragrafo.className = 'vazio';
	paragrafo.textContent = texto;
	area.replaceChildren(paragrafo);
}

// Cria o botão de uma localidade (nome, região e coordenadas)
function criarBotaoLocal(local, selecionado) {
	const botao = document.createElement('button');
	botao.type = 'button';
	botao.className = 'resultado';
	botao.setAttribute('aria-pressed', selecionado ? 'true' : 'false');

	const nome = document.createElement('span');
	nome.className = 'resultado__nome';
	nome.textContent = local.nome;

	const detalhes = document.createElement('span');
	detalhes.className = 'resultado__detalhes';
	detalhes.textContent = descreverLocal(local) || 'Região não informada';

	// Coordenadas ajudam a diferenciar cidades com o mesmo nome
	const coordenadas = document.createElement('span');
	coordenadas.className = 'resultado__coordenadas';
	coordenadas.textContent = `Lat. ${local.latitude.toFixed(2)}, long. ${local.longitude.toFixed(2)}`;

	botao.append(nome, detalhes, coordenadas);

	botao.addEventListener('click', function () {
		selecionarCidade(local, true);
	});

	return botao;
}

// Cria a lista completa de localidades na tela
function exibirResultados(locais) {
	ultimosResultados = locais; // guarda para poder mostrar a lista de novo

	if (locais.length === 0) {
		mostrarVazio(areaResultados, 'Nenhuma localidade encontrada.');
		return;
	}

	const lista = document.createElement('ul');
	lista.className = 'lista-resultados';

	locais.forEach(function (local) {
		const selecionado = cidadeSelecionada !== null && mesmoLocal(local, cidadeSelecionada);
		const item = document.createElement('li');
		item.appendChild(criarBotaoLocal(local, selecionado));
		lista.appendChild(item);
	});

	areaResultados.replaceChildren(lista);
}

// Depois da escolha, mostra só a localidade selecionada e um link
// para voltar à lista, caso o usuário queira trocar
function mostrarApenasSelecionada(local) {
	const lista = document.createElement('ul');
	lista.className = 'lista-resultados';
	const item = document.createElement('li');
	const botaoEscolhido = criarBotaoLocal(local, true);
	item.appendChild(botaoEscolhido);
	lista.appendChild(item);
	areaResultados.replaceChildren(lista);

	const outras = ultimosResultados.length - 1;
	if (outras > 0) {
		const botaoOutras = document.createElement('button');
		botaoOutras.type = 'button';
		botaoOutras.className = 'botao-link';
		botaoOutras.textContent = outras === 1
			? 'Ver a outra localidade encontrada'
			: `Ver as outras ${outras} localidades encontradas`;

		botaoOutras.addEventListener('click', function () {
			exibirResultados(ultimosResultados);
			// Leva o foco do teclado para a localidade que estava escolhida
			const marcado = areaResultados.querySelector('.resultado[aria-pressed="true"]');
			if (marcado) {
				marcado.focus();
			}
		});

		areaResultados.appendChild(botaoOutras);
	}

	// O botão clicado foi recriado; o foco vai para o novo,
	// sem rolar a tela (a rolagem é feita por levarAoPainel)
	botaoEscolhido.focus({ preventScroll: true });
}

// No celular, rola a tela até o painel do tempo
function levarAoPainel() {
	// No computador o painel já fica visível, ao lado dos resultados
	if (!window.matchMedia('(max-width: 799px)').matches) {
		return;
	}
	const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	document.getElementById('area-atual').scrollIntoView({
		behavior: reduzirMovimento ? 'auto' : 'smooth',
		block: 'start'
	});
}

// Registra a localidade escolhida e inicia a consulta do tempo.
// veioDaPesquisa: true quando o clique foi na lista de resultados,
// false quando foi na lista de favoritos
function selecionarCidade(local, veioDaPesquisa) {
	cidadeSelecionada = local;

	if (veioDaPesquisa) {
		mostrarApenasSelecionada(local);
	} else {
		// Escolha pelos favoritos: só tira o destaque dos resultados
		areaResultados.querySelectorAll('.resultado').forEach(function (botao) {
			botao.setAttribute('aria-pressed', 'false');
		});
	}

	// A segunda requisição só acontece aqui, depois que a primeira
	// (geocodificação) já forneceu as coordenadas da cidade
	consultarClima(local);
	levarAoPainel();
}

// =========================================================
// Condições atuais e previsão
// =========================================================

// Troca a cor do painel "Tempo agora" (null volta ao visual padrão)
function aplicarTema(grupo) {
	const painel = document.getElementById('area-atual');
	painel.className = 'area area--destaque';
	if (grupo) {
		painel.classList.add(`tema-${grupo}`);
	}
}

// Cria o ícone do tempo; aria-hidden evita que leitores de tela
// leiam o emoji, já que a descrição em texto aparece ao lado
function criarIcone(icone, classe) {
	const span = document.createElement('span');
	span.className = classe;
	span.setAttribute('aria-hidden', 'true');
	span.textContent = icone;
	return span;
}

// Faz a segunda requisição, usando as coordenadas da cidade selecionada
function consultarClima(local) {
	numeroConsultaAtual++;
	const estaConsulta = numeroConsultaAtual;

	// Remove os dados da cidade anterior antes de mostrar os novos
	cidadeExibida = null;
	aplicarTema(null);
	mostrarVazio(areaTempoAtual, `Carregando o tempo em ${local.nome}...`);
	mostrarVazio(areaPrevisao, 'Carregando a previsão...');
	atualizarMensagem(`Carregando as condições meteorológicas de ${local.nome}...`, 'carregando');

	buscarPrevisao(local)
		.then(function (dados) {
			// Se outra cidade foi selecionada nesse meio-tempo, ignora esta resposta
			if (estaConsulta !== numeroConsultaAtual) {
				return;
			}

			exibirTempoAtual(local, dados.current, dados.current_units || {});
			// A API devolve o horário atual no fuso da cidade (ex.: "2026-10-27T14:15");
			// a parte antes do "T" é a data de hoje lá
			const hojeNaCidade = typeof dados.current.time === 'string'
				? dados.current.time.split('T')[0]
				: dados.daily.time[0];
			exibirPrevisao(dados.daily, dados.daily_units || {}, hojeNaCidade);
			atualizarMensagem(`Tempo atualizado para ${local.nome}.`, 'sucesso');
		})
		.catch(function (erro) {
			if (estaConsulta !== numeroConsultaAtual) {
				return;
			}
			console.error(erro);
			// Não deixa dados antigos na tela, para não confundir as cidades
			mostrarVazio(areaTempoAtual, `Não foi possível carregar o tempo em ${local.nome}.`);
			mostrarVazio(areaPrevisao, 'Previsão indisponível.');
			atualizarMensagem('Erro ao consultar a previsão. Clique na cidade novamente para tentar outra vez.', 'erro');
		});
}

// Cria um par "rótulo: valor" dentro de uma lista de definições (<dl>)
function criarDetalhe(rotulo, valor) {
	const grupo = document.createElement('div');
	const termo = document.createElement('dt');
	const definicao = document.createElement('dd');
	termo.textContent = rotulo;
	definicao.textContent = valor;
	grupo.append(termo, definicao);
	return grupo;
}

// Monta o painel com as condições atuais
function exibirTempoAtual(local, atual, unidades) {
	const painel = document.createElement('div');
	painel.className = 'atual';

	const cidade = document.createElement('h3');
	cidade.className = 'atual__cidade';
	cidade.textContent = local.nome;

	const regiao = document.createElement('p');
	regiao.className = 'atual__regiao';
	regiao.textContent = descreverRegiao(local);

	const temperatura = document.createElement('p');
	temperatura.className = 'atual__temperatura';
	temperatura.textContent = formatarValor(atual.temperature_2m, unidades.temperature_2m);

	const condicao = document.createElement('p');
	condicao.className = 'atual__condicao';
	condicao.textContent = descreverCodigo(atual.weather_code);

	const detalhes = document.createElement('dl');
	detalhes.className = 'atual__detalhes';
	detalhes.append(
		criarDetalhe('Sensação térmica', formatarValor(atual.apparent_temperature, unidades.apparent_temperature)),
		criarDetalhe('Umidade relativa', formatarValor(atual.relative_humidity_2m, unidades.relative_humidity_2m)),
		criarDetalhe('Vento', formatarValor(atual.wind_speed_10m, unidades.wind_speed_10m))
	);

	// Botão de favorito, associado à cidade exibida no painel
	const botaoFavorito = document.createElement('button');
	botaoFavorito.type = 'button';
	botaoFavorito.id = 'botao-favorito';
	botaoFavorito.className = 'botao-favorito';
	botaoFavorito.addEventListener('click', function () {
		alternarFavorito(local);
	});

	// Linha do topo: nome e região à esquerda, botão à direita
	const identificacao = document.createElement('div');
	identificacao.append(cidade, regiao);
	const topo = document.createElement('div');
	topo.className = 'atual__topo';
	topo.append(identificacao, botaoFavorito);

	// Temperatura com o ícone ao lado
	const clima = classificarTempo(atual.weather_code, atual.is_day !== 0);
	const principal = document.createElement('div');
	principal.className = 'atual__principal';
	principal.append(temperatura, criarIcone(clima.icone, 'atual__icone'));

	painel.append(topo, principal, condicao, detalhes);
	aplicarTema(clima.grupo);

	// Horário da medição, no fuso da cidade (ex.: "2026-10-27T14:15")
	if (typeof atual.time === 'string' && atual.time.includes('T')) {
		const horario = document.createElement('p');
		horario.className = 'atual__horario';
		horario.textContent = `Medição das ${atual.time.split('T')[1]} (horário local)`;
		painel.appendChild(horario);
	}

	areaTempoAtual.replaceChildren(painel);

	cidadeExibida = local;
	atualizarBotaoFavorito();
}

// Monta os cartões da previsão diária
function exibirPrevisao(diario, unidades, hojeNaCidade) {
	// Pega o valor da posição "i" de uma lista, ou null se a lista não existir
	function valorDoDia(lista, i) {
		return Array.isArray(lista) ? lista[i] : null;
	}

	if (diario.time.length === 0) {
		mostrarVazio(areaPrevisao, 'A API não retornou dias de previsão.');
		return;
	}

	const lista = document.createElement('ul');
	lista.className = 'lista-previsao';

	diario.time.slice(0, 5).forEach(function (data, i) {
		const cartao = document.createElement('li');
		const codigoDoDia = valorDoDia(diario.weather_code, i);
		const climaDoDia = classificarTempo(codigoDoDia, true);

		cartao.className = 'dia';
		if (climaDoDia.grupo) {
			cartao.classList.add(`dia--${climaDoDia.grupo}`);
		}

		const titulo = document.createElement('h3');
		titulo.className = 'dia__data';
		titulo.textContent = formatarData(data, hojeNaCidade);

		const condicao = document.createElement('p');
		condicao.className = 'dia__condicao';
		condicao.append(
			criarIcone(climaDoDia.icone, 'dia__icone'),
			document.createTextNode(descreverCodigo(codigoDoDia))
		);

		const detalhes = document.createElement('dl');
		detalhes.className = 'dia__detalhes';
		detalhes.append(
			criarDetalhe('Mín.', formatarValor(valorDoDia(diario.temperature_2m_min, i), unidades.temperature_2m_min)),
			criarDetalhe('Máx.', formatarValor(valorDoDia(diario.temperature_2m_max, i), unidades.temperature_2m_max)),
			criarDetalhe('Chuva', formatarValor(valorDoDia(diario.precipitation_probability_max, i), unidades.precipitation_probability_max))
		);

		cartao.append(titulo, condicao, detalhes);
		lista.appendChild(cartao);
	});

	areaPrevisao.replaceChildren(lista);
}

// =========================================================
// Inicialização: recupera os favoritos ao abrir a página
// =========================================================
favoritos = carregarFavoritos();
exibirFavoritos();
