const selCilindros = document.getElementById('cilindros');
const txtObservaciones = document.getElementById('txt-observaciones');
const selBancos = document.getElementById('bancos');
const selValvulas = document.getElementById('valvulas');
const selUnidad = document.getElementById('unidad');
const selEscalon = document.getElementById('escalon');
const selModo = document.getElementById('modo-reparto');

const admMin = document.getElementById('adm-min');
const admMax = document.getElementById('adm-max');
const admIdeal = document.getElementById('adm-ideal');
const escMin = document.getElementById('esc-min');
const escMax = document.getElementById('esc-max');
const escIdeal = document.getElementById('esc-ideal');

const vehCliente = document.getElementById('veh-cliente');
const vehMarca = document.getElementById('veh-marca');
const vehModelo = document.getElementById('veh-modelo');
const vehAnio = document.getElementById('veh-anio');
const vehMotor = document.getElementById('veh-motor');
const badgeTrabajoActual = document.getElementById('badge-trabajo-actual');

const cuerpoValvulas = document.getElementById('cuerpo-valvulas');
const cuerpoInventario = document.getElementById('cuerpo-inventario');
const cuerpoSinNumero = document.getElementById('cuerpo-sin-numero');

const btnReset = document.getElementById('btn-reset');
const btnGuardar = document.getElementById('btn-guardar');
const btnTrabajos = document.getElementById('btn-trabajos');
const btnImprimir = document.getElementById('btn-imprimir');
const btnAgregarSn = document.getElementById('btn-agregar-sn');
const contadorTrabajos = document.getElementById('contador-trabajos');

const contenedorBtnAplicar = document.getElementById('contenedor-btn-aplicar');
const btnAplicarReparto = document.getElementById('btn-aplicar-reparto');
const textoAyudaAplicar = document.getElementById('texto-ayuda-aplicar');
const avisoRemedicion = document.getElementById('aviso-remedicion');

const modalTrabajos = document.getElementById('modal-trabajos');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');
const listaTrabajosGuardados = document.getElementById('lista-trabajos-guardados');

const STORAGE_KEY = 'san_alejo_trabajos_buzos_v1';
let trabajoActualId = null;

function redondearEscalon(valor, escalon) {
  return Math.round(valor / escalon) * escalon;
}

function actualizarColorModo() {
  const val = selModo.value.toUpperCase();
  selModo.classList.remove('modo-pendiente', 'modo-automatico', 'modo-manual');
  if (val === 'AUTOMATICO' || val === 'AUTOMÁTICO') selModo.classList.add('modo-automatico');
  else if (val === 'MANUAL') selModo.classList.add('modo-manual');
  else selModo.classList.add('modo-pendiente');
}

function crearFilaSinNumero(vals = []) {
  const tr = document.createElement('tr');
  const campos = [
    { tipo: 'text', ph: 'BANCO 1', val: vals[0] || '' },
    { tipo: 'text', ph: 'CIL 1', val: vals[1] || '' },
    { tipo: 'text', ph: 'ADMISIÓN', val: vals[2] || '' },
    { tipo: 'text', ph: 'BUZO 1', val: vals[3] || '' },
    { tipo: 'number', ph: '507', cls: 'sn-buzo', val: vals[4] || '' },
    { tipo: 'number', ph: '0.20', cls: 'sn-conocido', step: '0.001', val: vals[5] || '' },
    { tipo: 'number', ph: '0.25', cls: 'sn-borrado', step: '0.001', val: vals[6] || '' }
  ];
  campos.forEach(c => {
    const td = document.createElement('td');
    const inp = document.createElement('input');
    inp.type = c.tipo;
    inp.placeholder = c.ph;
    if (c.cls) inp.className = c.cls;
    if (c.step) inp.step = c.step;
    inp.value = c.val;
    td.appendChild(inp);
    tr.appendChild(td);
  });
  const tdRes = document.createElement('td');
  tdRes.className = 'sn-resultado';
  tdRes.textContent = '-';
  tr.appendChild(tdRes);
  return tr;
}

function construirTabla() {
  const cilindros = parseInt(selCilindros.value);
  const bancos = parseInt(selBancos.value);
  const valvulas = parseInt(selValvulas.value);
  cuerpoValvulas.innerHTML = '';
  const cilPorBanco = cilindros / bancos;
  const buzosPorArbol = valvulas / 2;
  const arboles = ['ADMISION', 'ESCAPE'];

  for (let b = 1; b <= bancos; b++) {
    for (const arbol of arboles) {
      const trBarra = document.createElement('tr');
      trBarra.className = 'barra-banco';
      const tdBarra = document.createElement('td');
      tdBarra.colSpan = 11;
     tdBarra.textContent = `${t('banco')} ${b} | ${arbol === 'ADMISION' ? t('admision') : t('escape')}`;
      trBarra.appendChild(tdBarra);
      cuerpoValvulas.appendChild(trBarra);

      for (let c = 1; c <= cilPorBanco; c++) {
        const numCil = bancos === 1 ? c : (b === 1 ? c * 2 - 1 : c * 2);
        for (let v = 1; v <= buzosPorArbol; v++) {
          const posicion = valvulas === 2 ? 'ÚNICO' : `${t('buzo')} ${v}`;
          const tr = document.createElement('tr');
          tr.className = 'fila-valvula';
          tr.dataset.arbol = arbol;

          const claseBanco = b === 1 ? 'celda-banco-1' : 'celda-banco-2';
          const claseArbol = arbol === 'ADMISION' ? 'celda-admision' : 'celda-escape';
          const claseBuzo = v === 1 ? 'celda-buzo-1' : 'celda-buzo-2';

                    const celdasTexto = [
            { txt: `${t('banco')} ${b}`, cls: claseBanco },
            { txt: `${t('cilindro')} ${numCil}`, cls: '' },
            { txt: arbol === 'ADMISION' ? t('admision') : t('escape'), cls: claseArbol },
            { txt: posicion, cls: claseBuzo }
          ];
          celdasTexto.forEach(item => {
            const td = document.createElement('td');
            if (item.cls) td.className = item.cls;
            td.textContent = item.txt;
            tr.appendChild(td);
          });

          const tdBuzo = document.createElement('td');
          const inBuzo = document.createElement('input');
          inBuzo.type = 'text';
          inBuzo.className = 'in-buzo';
          inBuzo.placeholder = '---';
          tdBuzo.appendChild(inBuzo);
          tr.appendChild(tdBuzo);


          const tdLuz = document.createElement('td');
          const inLuz = document.createElement('input');
          inLuz.type = 'number';
          inLuz.step = '0.001';
          inLuz.className = 'in-luz';
          inLuz.placeholder = '0.00';
          tdLuz.appendChild(inLuz);
          tr.appendChild(tdLuz);

          const colAuto = [
            `celda-ideal ${claseArbol}`,
            'celda-estado',
            'celda-necesario',
            'celda-recomendado',
            'celda-disponible'
          ];
          colAuto.forEach(cls => {
            const td = document.createElement('td');
            td.className = cls;
            td.textContent = '-';
            tr.appendChild(td);
          });

          cuerpoValvulas.appendChild(tr);
        }
      }
    }
  }
  actualizarAvisoRemedicion();
  recalcularTodo();
}
function actualizarAvisoRemedicion() {
  const aviso = document.getElementById('aviso-remedicion');
  if (!aviso) return;
  const hayPendientes = document.querySelectorAll('.fila-valvula[data-pendiente-remedir="true"]').length > 0;
  aviso.classList.toggle('oculto', !hayPendientes);
}

let escalonManualForzado = false;
selEscalon.addEventListener('change', () => { escalonManualForzado = true; });

function detectarEscalonReal(filas) {
  const medidas = [...new Set(
    filas.map(tr => parseFloat(tr.querySelector('.in-buzo').value)).filter(v => !isNaN(v) && v > 0)
  )].sort((a, b) => a - b);

  if (medidas.length < 2) return null;

  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  let paso = 0;
  for (let i = 1; i < medidas.length; i++) {
    const diff = Math.round(medidas[i] - medidas[i - 1]);
    if (diff > 0) paso = paso === 0 ? diff : gcd(paso, diff);
  }
  return [1, 2, 3, 4, 5].includes(paso) ? paso : null;
}

let inventarioTotal = {};

function recalcularTodo() {
  actualizarColorModo();
  const factor = selUnidad.value === 'mm' ? 100 : 2540;
  const filas = Array.from(document.querySelectorAll('.fila-valvula'));

  if (!escalonManualForzado) {
    const detectado = detectarEscalonReal(filas);
    if (detectado !== null && parseInt(selEscalon.value) !== detectado) {
      selEscalon.value = String(detectado);
    }
  }

  const escalon = parseInt(selEscalon.value);
  const modo = selModo.value;
  inventarioTotal = {};
  let totalSinNumero = 0;

  const datosFilas = filas.map(tr => {
    const arbol = tr.dataset.arbol;
    const min = parseFloat(arbol === 'ADMISION' ? admMin.value : escMin.value);
    const max = parseFloat(arbol === 'ADMISION' ? admMax.value : escMax.value);
    const ideal = parseFloat(arbol === 'ADMISION' ? admIdeal.value : escIdeal.value);
    const rawBuzo = tr.querySelector('.in-buzo').value;
    const esSinNum = esTextoSinNumero(rawBuzo);
    const buzoActual = esSinNum ? NaN : parseFloat(rawBuzo);
    const luzMedida = parseFloat(tr.querySelector('.in-luz').value);

    const tdIdeal = tr.querySelector('.celda-ideal');
    const tdEstado = tr.querySelector('.celda-estado');
    const tdNecesario = tr.querySelector('.celda-necesario');
    const tdRecomendado = tr.querySelector('.celda-recomendado');

    tdIdeal.textContent = !isNaN(ideal) ? ideal : '-';

    if (esSinNum) {
      totalSinNumero++;
    } else if (!isNaN(buzoActual)) {
      inventarioTotal[buzoActual] = (inventarioTotal[buzoActual] || 0) + 1;
    }

    if (tr.dataset.pendienteRemedir === 'true') {
      tdNecesario.textContent = '-';
      tdRecomendado.className = 'celda-recomendado';
      tdRecomendado.textContent = t('remedir');
      return { tr, buzoActual, esSinNum, necesario: null, noCambiar: false };
    }

    tdEstado.className = 'celda-estado';
    tdRecomendado.className = 'celda-recomendado';

    if ((!esSinNum && isNaN(buzoActual)) || isNaN(luzMedida) || isNaN(min) || isNaN(max) || isNaN(ideal)) {
      tdEstado.textContent = '-';
      tdNecesario.textContent = '-';
      tdRecomendado.textContent = '-';
      return { tr, buzoActual, esSinNum, necesario: null, noCambiar: false };
    }

    let estado = '';
    if (Math.abs(luzMedida - ideal) <= 0.0005) {
      estado = 'EXCELENTE';
      tdEstado.classList.add('estado-excelente');
    } else if (luzMedida >= min - 0.0005 && luzMedida <= max + 0.0005) {
      estado = 'BUENO';
      tdEstado.classList.add('estado-bueno');
    } else {
      estado = 'FUERA DE RANGO';
      tdEstado.classList.add('estado-fuera');
    }
    tdEstado.textContent = estado === 'EXCELENTE' ? t('estExcelente') : (estado === 'BUENO' ? t('estBueno') : t('estFuera'));

    if (esSinNum) {
      tdNecesario.textContent = '-';
      tdRecomendado.textContent = '-';
      return { tr, buzoActual: NaN, esSinNum: true, luzMedida, min, max, necesario: null, noCambiar: false };
    }

    const exacto = buzoActual + ((luzMedida - ideal) * factor);
    const necesario = redondearEscalon(exacto, escalon);
    tdNecesario.textContent = necesario;

    const noCambiar = (estado === 'EXCELENTE' || necesario === buzoActual);    if (noCambiar) {
      tdRecomendado.textContent = t('noCambiar');
      tdRecomendado.classList.add('estado-excelente');
    } else {
      tdRecomendado.textContent = necesario;
      tdRecomendado.classList.add(Math.abs(exacto - necesario) < 0.05 ? 'rec-exacto' : 'rec-cercano');
    }
    return { tr, buzoActual, esSinNum: false, luzMedida, min, max, necesario, noCambiar };
  });

  const disponibles = { ...inventarioTotal };
  let filasConDatos = 0;
  let manualesCompletos = 0;
  const faltantesComprar = {};
  const bloqueFaltantes = document.getElementById('bloque-faltantes');
  const cuerpoFaltantes = document.getElementById('cuerpo-faltantes');
  const btnCalcFaltantes = document.getElementById('btn-calc-faltantes');

  
  const bloqueoAutoPorSinNumero = (modo === 'AUTOMATICO' && totalSinNumero > 0);

  datosFilas.forEach(item => {
    const tdDisp = item.tr.querySelector('.celda-disponible');
    if (modo === 'PENDIENTE' || bloqueoAutoPorSinNumero || item.esSinNum) {
      if (modo !== 'MANUAL') {
        tdDisp.textContent = '-';
      }
    }

    if (modo === 'AUTOMATICO' && !bloqueoAutoPorSinNumero) {
      if (!isNaN(item.buzoActual)) {
        filasConDatos++;
        if (item.noCambiar && disponibles[item.buzoActual] > 0) {
          disponibles[item.buzoActual]--;
        }
      }
    } else if (modo === 'MANUAL') {

      if (!tdDisp.querySelector('input')) {
        tdDisp.textContent = '';
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.className = 'in-manual';
        inp.placeholder = '---';
        if (item.noCambiar && !isNaN(item.buzoActual)) inp.value = item.buzoActual;

        inp.addEventListener('change', () => {
          const val = parseFloat(inp.value);
          if (!isNaN(val)) {
            let usadosAntes = 0;
            document.querySelectorAll('.in-manual').forEach(otro => {
              if (otro !== inp && parseFloat(otro.value) === val) usadosAntes++;
            });
            const totalEnCharola = inventarioTotal[val] || 0;

            if (totalEnCharola === 0) {
              alert(`⚠️ El buzo #${val} no existe en tu inventario sobrante.`);
              inp.value = '';
              recalcularTodo();
              return;
            }
            if (usadosAntes >= totalEnCharola) {
              alert(`⚠️ Ya usaste todos tus buzos #${val} disponibles (0 sobrantes).`);
              inp.value = '';
              recalcularTodo();
              return;
            }
            if (!isNaN(item.buzoActual) && !isNaN(item.luzMedida)) {
              const nuevaLuz = item.luzMedida + ((item.buzoActual - val) / factor);
              if (nuevaLuz < item.min - 0.0005 || nuevaLuz > item.max + 0.0005) {
                alert(`⚠️ El buzo #${val} deja la luz fuera de rango (${nuevaLuz.toFixed(4)}). Elige otra medida.`);
                inp.value = '';
                recalcularTodo();
                return;
              }
            }
          }
          recalcularTodo();
        });

        tdDisp.appendChild(inp);
      }

      const valManual = parseFloat(tdDisp.querySelector('input').value);
      if (!isNaN(item.buzoActual)) {
        filasConDatos++;
        if (!isNaN(valManual)) {
          manualesCompletos++;
          if (disponibles[valManual] > 0) disponibles[valManual]--;
        }
      }
    }
  });

    if (modo === 'AUTOMATICO' && !bloqueoAutoPorSinNumero) {
    datosFilas.forEach(item => {
      if (!isNaN(item.buzoActual) && item.noCambiar) {
        const tdDisp = item.tr.querySelector('.celda-disponible');
        tdDisp.textContent = item.buzoActual;
        if (disponibles[item.buzoActual] > 0) disponibles[item.buzoActual]--;
      }
    });

    const pendientesAuto = datosFilas.filter(item => item.necesario !== null && !item.noCambiar);
    const totalDisp = Object.keys(disponibles).map(Number);

    pendientesAuto.sort((a, b) => {
      const opcA = totalDisp.filter(m => {
        if (disponibles[m] <= 0) return false;
        const l = a.luzMedida + ((a.buzoActual - m) / factor);
        return l >= a.min - 0.0005 && l <= a.max + 0.0005;
      }).length;
      const opcB = totalDisp.filter(m => {
        if (disponibles[m] <= 0) return false;
        const l = b.luzMedida + ((b.buzoActual - m) / factor);
        return l >= b.min - 0.0005 && l <= b.max + 0.0005;
      }).length;
      return opcA - opcB;
    });

    pendientesAuto.forEach(item => {
      const tdDisp = item.tr.querySelector('.celda-disponible');
      const candidatos = Object.keys(disponibles).map(Number).filter(b => {
        if (disponibles[b] <= 0) return false;
        const luzSim = item.luzMedida + ((item.buzoActual - b) / factor);
        return luzSim >= item.min - 0.0005 && luzSim <= item.max + 0.0005;
      });

      if (candidatos.length > 0) {
        candidatos.sort((a, b) => Math.abs(a - item.necesario) - Math.abs(b - item.necesario));
        const elegido = candidatos[0];
        tdDisp.textContent = elegido;
        disponibles[elegido]--;
      } else {
        tdDisp.textContent = `COMPRAR ${item.necesario}`;
        faltantesComprar[item.necesario] = (faltantesComprar[item.necesario] || 0) + 1;
      }
    });
  }

  cuerpoInventario.textContent = '';

  if (totalSinNumero > 0) {
    const trSn = document.createElement('tr');
    ['S/N', totalSinNumero, totalSinNumero].forEach(val => {
      const td = document.createElement('td');
      td.textContent = val;
      td.style.backgroundColor = '#7f1d1d';
      td.style.color = '#fecaca';
      td.style.fontWeight = 'bold';
      td.style.borderColor = '#ef4444';
      trSn.appendChild(td);
    });
    cuerpoInventario.appendChild(trSn);
  }

  Object.keys(inventarioTotal).map(Number).sort((a, b) => a - b).forEach(medida => {
    const tot = inventarioTotal[medida];
    const sob = (modo === 'PENDIENTE' || bloqueoAutoPorSinNumero) ? tot : (disponibles[medida] || 0);
    const tr = document.createElement('tr');
    [medida, tot, sob].forEach(val => {
      const td = document.createElement('td');
      td.textContent = val;
      tr.appendChild(td);
    });
    cuerpoInventario.appendChild(tr);
  });

    if (bloqueFaltantes && cuerpoFaltantes && btnCalcFaltantes) {
    if (modo === 'PENDIENTE') {
      bloqueFaltantes.classList.add('oculto');
      cuerpoFaltantes.textContent = '';
    } else if (modo === 'AUTOMATICO') {
      bloqueFaltantes.classList.remove('oculto');
      btnCalcFaltantes.classList.add('oculto');
      cuerpoFaltantes.textContent = '';
            if (bloqueoAutoPorSinNumero) {
        cuerpoFaltantes.innerHTML = `<tr><td colspan="2" style="background:#7f1d1d; color:#fecaca; font-weight:bold; white-space:normal; font-size:0.76rem; padding:8px 6px; border:1px solid #ef4444;">${t('bloqueoAutoSinNum')}</td></tr>`;
      } else {
        const listaFalt = Object.keys(faltantesComprar).map(Number).sort((a, b) => a - b);
        if (listaFalt.length === 0) {
          cuerpoFaltantes.innerHTML = `<tr><td colspan="2" style="color:#4cd137; font-weight:bold; white-space:normal; font-size:0.78rem; padding:6px 4px;">${t('sinFaltantesTodo')}</td></tr>`;
        } else {
          listaFalt.forEach(med => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td style="font-weight:bold; color:#ff6b6b;">#${med}</td><td style="font-weight:bold;">${faltantesComprar[med]}</td>`;
            cuerpoFaltantes.appendChild(tr);
          });
        }
      }
    } else if (modo === 'MANUAL') {
      bloqueFaltantes.classList.remove('oculto');
      btnCalcFaltantes.classList.remove('oculto');
      cuerpoFaltantes.innerHTML = `<tr><td colspan="2" style="color:#94a3b8; font-size:0.76rem; white-space:normal; padding:6px 4px;">${t('msgPresionaCalc')}</td></tr>`;
      const sobrantesMed = Object.keys(disponibles).map(Number).filter(b => disponibles[b] > 0);
      const filasVacias = datosFilas.filter(item => {
        if (isNaN(item.buzoActual) || isNaN(item.luzMedida)) return false;
        const inp = item.tr.querySelector('.in-manual');
        return inp && inp.value === '';
      });

      let algunoCabe = false;
      filasVacias.forEach(item => {
        sobrantesMed.forEach(b => {
          const luzSim = item.luzMedida + ((item.buzoActual - b) / factor);
          if (luzSim >= item.min - 0.0005 && luzSim <= item.max + 0.0005) {
            algunoCabe = true;
          }
        });
      });

      btnCalcFaltantes.disabled = !(filasVacias.length > 0 && !algunoCabe);
      btnCalcFaltantes.onclick = () => {
        cuerpoFaltantes.textContent = '';
        const faltManual = {};
        filasVacias.forEach(item => {
          if (item.necesario !== null) {
            faltManual[item.necesario] = (faltManual[item.necesario] || 0) + 1;
            const inp = item.tr.querySelector('.in-manual');
            if (inp) inp.placeholder = `COMP ${item.necesario}`;
          }
        });
        const meds = Object.keys(faltManual).map(Number).sort((a, b) => a - b);
        if (meds.length === 0) {
          cuerpoFaltantes.innerHTML = `<tr><td colspan="2" style="color:#4cd137; font-weight:bold; white-space:normal; font-size:0.78rem; padding:6px 4px;">${t('sinFaltantesTodo')}</td></tr>`;
        } else {
          meds.forEach(med => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td style="font-weight:bold; color:#ff6b6b;">#${med}</td><td style="font-weight:bold;">${faltManual[med]}</td>`;
            cuerpoFaltantes.appendChild(tr);
          });
        }

        btnAplicarReparto.disabled = false;
        textoAyudaAplicar.textContent = t('ayudaManualFaltantes');
      };
    }
  }

  if (modo === 'PENDIENTE') {
    contenedorBtnAplicar.classList.add('oculto');
  } else if (modo === 'AUTOMATICO') {
    contenedorBtnAplicar.classList.remove('oculto');
    if (bloqueoAutoPorSinNumero) {
      btnAplicarReparto.disabled = true;
      textoAyudaAplicar.textContent = t('bloqueoAutoSinNum');
    } else {
      btnAplicarReparto.disabled = filasConDatos === 0;
      textoAyudaAplicar.textContent = filasConDatos > 0
        ? t('ayudaListoAuto')
        : t('ayudaCapturaPrimero');
    }
  } else if (modo === 'MANUAL') {
    contenedorBtnAplicar.classList.remove('oculto');
    const completo = filasConDatos > 0 && manualesCompletos >= filasConDatos;
    btnAplicarReparto.disabled = !completo;
    textoAyudaAplicar.textContent = completo
      ? t('ayudaManualCompleto')
      : `${t('ayudaAsignaTodos')} (${manualesCompletos}/${filasConDatos}) ${t('ayudaParaActivar')}`;
  }
}

btnAplicarReparto.addEventListener('click', () => {
  const modo = selModo.value;
  if (modo === 'PENDIENTE') return;
  const filas = Array.from(document.querySelectorAll('.fila-valvula'));
  let cambiosAplicados = 0;

  filas.forEach(tr => {
    const inBuzo = tr.querySelector('.in-buzo');
    const inLuz = tr.querySelector('.in-luz');
    const tdDisp = tr.querySelector('.celda-disponible');
    const tdEstado = tr.querySelector('.celda-estado');

    let nuevoBuzo = NaN;
    if (modo === 'MANUAL') {
      const inp = tdDisp.querySelector('input');
      if (inp) nuevoBuzo = parseFloat(inp.value);
    } else if (modo === 'AUTOMATICO') {
      nuevoBuzo = parseFloat(tdDisp.textContent);
    }

    if (!isNaN(nuevoBuzo)) {
      const buzoViejo = parseFloat(inBuzo.value);
      inBuzo.value = nuevoBuzo;
      if (buzoViejo !== nuevoBuzo || tdEstado.textContent !== t('estExcelente')) {
        tr.dataset.pendienteRemedir = 'true';
        inLuz.value = '';
        inLuz.placeholder = t('phNuevaLuz');
      }
      cambiosAplicados++;
    }
  });

  if (cambiosAplicados > 0) {
    selModo.value = 'PENDIENTE';
    actualizarAvisoRemedicion();
    recalcularTodo();
  }
});

function esTextoSinNumero(valor) {
  const limpio = String(valor || '').trim().toUpperCase().replace(/\s+/g, '');
  return limpio === 'SIN' || limpio === 'S/N' || limpio === 'SN';
}

function traducirFilasSinNumero() {
  const filasValvulas = Array.from(document.querySelectorAll('.fila-valvula'));
  document.querySelectorAll('#cuerpo-sin-numero tr').forEach(filaSn => {
    const inputs = filaSn.querySelectorAll('input');
    if (inputs.length >= 4) {
      inputs[0].placeholder = t('phSnBanco');
      inputs[1].placeholder = t('phSnCil');
      inputs[2].placeholder = t('admision');
      inputs[3].placeholder = t('phSnPos');

      const idxStr = filaSn.dataset.origenFila;
      if (idxStr !== undefined && idxStr !== '' && filasValvulas[parseInt(idxStr)]) {
        const celdas = filasValvulas[parseInt(idxStr)].querySelectorAll('td');
        inputs[0].value = celdas[0] ? celdas[0].textContent.trim() : '';
        inputs[1].value = celdas[1] ? celdas[1].textContent.trim().replace(new RegExp(t('cilindro'), 'i'), t('cilCorto')) : '';
        inputs[2].value = celdas[2] ? celdas[2].textContent.trim() : '';
        inputs[3].value = celdas[3] ? celdas[3].textContent.trim() : '';
      }
    }
  });
}

function sincronizarFilaSinNumeroDesdeTabla(trValvula, indiceFila) {
  const valBuzo = trValvula.querySelector('.in-buzo').value;
  const valLuz = trValvula.querySelector('.in-luz').value;
  const selectorExistente = `#cuerpo-sin-numero tr[data-origen-fila="${indiceFila}"]`;
  let filaSn = document.querySelector(selectorExistente);

  if (!esTextoSinNumero(valBuzo)) {
    if (filaSn) {
      if (document.querySelectorAll('#cuerpo-sin-numero tr').length > 1) {
        filaSn.remove();
      } else {
        delete filaSn.dataset.origenFila;
        filaSn.querySelectorAll('input').forEach(i => i.value = '');
        filaSn.querySelector('.sn-resultado').textContent = '-';
      }
    }
    return;
  }

  const celdas = trValvula.querySelectorAll('td');
  const bancoTxt = celdas[0] ? celdas[0].textContent.trim() : '';
  const cilTxt = celdas[1] ? celdas[1].textContent.trim().replace(new RegExp(t('cilindro'), 'i'), t('cilCorto')) : '';
  const arbolTxt = celdas[2] ? celdas[2].textContent.trim() : '';
  const posTxt = celdas[3] ? celdas[3].textContent.trim() : '';

  if (!filaSn) {
    const filaVacia = Array.from(document.querySelectorAll('#cuerpo-sin-numero tr')).find(tr => {
      return !tr.dataset.origenFila && Array.from(tr.querySelectorAll('input')).every(i => i.value.trim() === '');
    });
    if (filaVacia) {
      filaSn = filaVacia;
    } else {
      filaSn = crearFilaSinNumero();
      cuerpoSinNumero.appendChild(filaSn);
    }
    filaSn.dataset.origenFila = String(indiceFila);
  }

  const inputsSn = filaSn.querySelectorAll('input');
  inputsSn[0].value = bancoTxt;
  inputsSn[1].value = cilTxt;
  inputsSn[2].value = arbolTxt;
  inputsSn[3].value = posTxt;
  filaSn.querySelector('.sn-borrado').value = valLuz;
  calcularBuzoSinNumero();
}

function calcularBuzoSinNumero() {
  const factor = selUnidad.value === 'mm' ? 100 : 2540;
  const escalon = parseInt(selEscalon.value);
  let huboCambioTabla = false;

  document.querySelectorAll('#cuerpo-sin-numero tr').forEach(fila => {
    const buzoConocido = parseFloat(fila.querySelector('.sn-buzo').value);
    const luzConocido = parseFloat(fila.querySelector('.sn-conocido').value);
    const luzBorrado = parseFloat(fila.querySelector('.sn-borrado').value);
    const celdaRes = fila.querySelector('.sn-resultado');

    if (isNaN(buzoConocido) || isNaN(luzConocido) || isNaN(luzBorrado)) {
      celdaRes.textContent = '-';
      return;
    }

    const exacto = buzoConocido + ((luzConocido - luzBorrado) * factor);
    const numeroReal = redondearEscalon(exacto, escalon);
    celdaRes.textContent = numeroReal;

    if (fila.dataset.origenFila !== undefined && fila.dataset.origenFila !== '') {
      const filasValvulas = document.querySelectorAll('.fila-valvula');
      const trDestino = filasValvulas[parseInt(fila.dataset.origenFila)];
      if (trDestino) {
        const inpBuzoDestino = trDestino.querySelector('.in-buzo');
        if (String(inpBuzoDestino.value) !== String(numeroReal)) {
          inpBuzoDestino.value = String(numeroReal);
          huboCambioTabla = true;
        }
      }
    }
  });

  if (huboCambioTabla) {
    recalcularTodo();
  }
}

btnAgregarSn.addEventListener('click', () => {
  cuerpoSinNumero.appendChild(crearFilaSinNumero());
  traducirFilasSinNumero();
});

function obtenerTrabajos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function guardarListaTrabajos(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  actualizarContadorTrabajos();
}

function actualizarContadorTrabajos() {
  contadorTrabajos.textContent = obtenerTrabajos().length;
}
function capturarEstadoActual() {
  const valvulasData = Array.from(document.querySelectorAll('.fila-valvula')).map(tr => {
    const inpManual = tr.querySelector('.in-manual');
    return {
      buzo: tr.querySelector('.in-buzo').value,
      luz: tr.querySelector('.in-luz').value,
      pendienteRemedir: tr.dataset.pendienteRemedir || '',
      estadoTexto: tr.querySelector('.celda-estado').textContent,
      estadoClase: tr.querySelector('.celda-estado').className,
      manual: inpManual ? inpManual.value : ''
    };
  });

  const sinNumeroData = Array.from(document.querySelectorAll('#cuerpo-sin-numero tr')).map(tr => {
    const inputs = tr.querySelectorAll('input');
    return Array.from(inputs).map(i => i.value);
  });

  return {
    id: trabajoActualId || ('OT-' + Date.now()),
    fecha: new Date().toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }),
    vehiculo: {
      cliente: vehCliente.value,
      marca: vehMarca.value,
      modelo: vehModelo.value,
      anio: vehAnio.value,
      motor: vehMotor.value,
            observaciones: txtObservaciones ? txtObservaciones.value : '',
    },
    config: {
      cilindros: selCilindros.value,
      bancos: selBancos.value,
      valvulas: selValvulas.value,
      unidad: selUnidad.value,
      escalon: selEscalon.value,
      modo: selModo.value
    },
    especificas: {
      admMin: admMin.value,
      admMax: admMax.value,
      admIdeal: admIdeal.value,
      escMin: escMin.value,
      escMax: escMax.value,
      escIdeal: escIdeal.value
    },
    valvulasData,
    sinNumeroData
  };
}

function cargarTrabajo(data) {
  trabajoActualId = data.id;
  vehCliente.value = data.vehiculo.cliente || '';
  vehMarca.value = data.vehiculo.marca || '';
  vehModelo.value = data.vehiculo.modelo || '';
  vehAnio.value = data.vehiculo.anio || '';
  vehMotor.value = data.vehiculo.motor || '';
   if (txtObservaciones) txtObservaciones.value = (data.vehiculo && data.vehiculo.observaciones) || '';


  selCilindros.value = data.config.cilindros;
  selBancos.value = data.config.bancos;
  selValvulas.value = data.config.valvulas;
  selUnidad.value = data.config.unidad;
  selEscalon.value = data.config.escalon;
  selModo.value = data.config.modo || 'PENDIENTE';

  admMin.value = data.especificas.admMin || '';
  admMax.value = data.especificas.admMax || '';
  admIdeal.value = data.especificas.admIdeal || '';
  escMin.value = data.especificas.escMin || '';
  escMax.value = data.especificas.escMax || '';
  escIdeal.value = data.especificas.escIdeal || '';

  construirTabla();

  const filas = Array.from(document.querySelectorAll('.fila-valvula'));
  data.valvulasData.forEach((v, idx) => {
    if (!filas[idx]) return;
    filas[idx].querySelector('.in-buzo').value = v.buzo || '';
    filas[idx].querySelector('.in-luz').value = v.luz || '';
    if (v.pendienteRemedir === 'true') {
      filas[idx].dataset.pendienteRemedir = 'true';
      filas[idx].querySelector('.celda-estado').textContent = v.estadoTexto;
      filas[idx].querySelector('.celda-estado').className = v.estadoClase;
    }
  });

  recalcularTodo();

  if (data.config.modo === 'MANUAL') {
    filas.forEach((tr, idx) => {
      const inp = tr.querySelector('.in-manual');
      if (inp && data.valvulasData[idx]) inp.value = data.valvulasData[idx].manual || '';
    });
    recalcularTodo();
  }

  if (data.sinNumeroData && data.sinNumeroData.length > 0) {
    cuerpoSinNumero.innerHTML = '';
    data.sinNumeroData.forEach(vals => {
      cuerpoSinNumero.appendChild(crearFilaSinNumero(vals));
    });
    calcularBuzoSinNumero();
  }

  actualizarAvisoRemedicion();
  const titulo = [data.vehiculo.marca, data.vehiculo.modelo, data.vehiculo.motor].filter(Boolean).join(' ') || data.vehiculo.cliente || data.id;
  badgeTrabajoActual.textContent = `EDITANDO: ${titulo}`;
  badgeTrabajoActual.classList.add('badge-guardado');
}

btnGuardar.addEventListener('click', () => {
  const estado = capturarEstadoActual();
  const lista = obtenerTrabajos();
  const idx = lista.findIndex(t => t.id === estado.id);
  if (idx >= 0) lista[idx] = estado;
  else lista.unshift(estado);

  guardarListaTrabajos(lista);
  trabajoActualId = estado.id;
  const titulo = [estado.vehiculo.marca, estado.vehiculo.modelo, estado.vehiculo.motor].filter(Boolean).join(' ') || estado.vehiculo.cliente || estado.id;
  badgeTrabajoActual.textContent = `GUARDADO: ${titulo}`;
  badgeTrabajoActual.classList.add('badge-guardado');

  const textoOrig = btnGuardar.textContent;
  btnGuardar.textContent = '✓ ¡GUARDADO!';
  setTimeout(() => { btnGuardar.textContent = textoOrig; }, 1500);
});
function renderizarModalTrabajos() {
  const lista = obtenerTrabajos();
  listaTrabajosGuardados.textContent = '';
  if (lista.length === 0) {
    const vacio = document.createElement('div');
    vacio.className = 'sin-trabajos';
    vacio.textContent = t('modalSinTrabajos');
    listaTrabajosGuardados.appendChild(vacio);
    return;
  }

  lista.forEach(trItem => {
    const tituloVeh = [trItem.vehiculo.marca, trItem.vehiculo.modelo, trItem.vehiculo.anio].filter(Boolean).join(' ') || t('modalVehSinNombre');
    const sub = [
      trItem.vehiculo.cliente ? `${t('modalCliente')} ${trItem.vehiculo.cliente}` : '',
      trItem.vehiculo.motor ? `${t('modalMotor')} ${trItem.vehiculo.motor}` : '',
      `${trItem.config.cilindros} ${t('cilCorto')} (${trItem.config.unidad.toUpperCase()})`,
      `${t('modalGuardado')} ${trItem.fecha}`
    ].filter(Boolean).join('  •  ');

    const div = document.createElement('div');
    div.className = 'item-trabajo';

    const info = document.createElement('div');
    info.className = 'info-trabajo';
    const strong = document.createElement('strong');
    strong.textContent = tituloVeh;
    const span = document.createElement('span');
    span.textContent = sub;
    info.appendChild(strong);
    info.appendChild(span);

    const acciones = document.createElement('div');
    acciones.className = 'acciones-trabajo';

    const btnCargar = document.createElement('button');
    btnCargar.type = 'button';
    btnCargar.className = 'btn-accion btn-azul';
    btnCargar.textContent = t('modalBtnContinuar');
    btnCargar.addEventListener('click', () => {
      cargarTrabajo(trItem);
      modalTrabajos.classList.add('oculto');
    });

    const btnBorrar = document.createElement('button');
    btnBorrar.type = 'button';
    btnBorrar.className = 'btn-accion btn-rojo';
    btnBorrar.textContent = t('modalBtnBorrar');
    btnBorrar.addEventListener('click', () => {
      const nueva = obtenerTrabajos().filter(item => item.id !== trItem.id);
      guardarListaTrabajos(nueva);
      if (trabajoActualId === trItem.id) {
        trabajoActualId = null;
        badgeTrabajoActual.textContent = t('badgeNuevo');
        badgeTrabajoActual.classList.remove('badge-guardado');
      }
      renderizarModalTrabajos();
    });

    acciones.appendChild(btnCargar);
    acciones.appendChild(btnBorrar);
    div.appendChild(info);
    div.appendChild(acciones);
    listaTrabajosGuardados.appendChild(div);
  });
}

btnTrabajos.addEventListener('click', () => {
  renderizarModalTrabajos();
  modalTrabajos.classList.remove('oculto');
});

btnCerrarModal.addEventListener('click', () => {
  modalTrabajos.classList.add('oculto');
});

modalTrabajos.addEventListener('click', (e) => {
  if (e.target === modalTrabajos) modalTrabajos.classList.add('oculto');
});

btnImprimir.addEventListener('click', () => {
  window.print();
});

const zonaTrabajo = document.querySelector('.zona-trabajo');
const selectoresConfig = [selCilindros, selBancos, selValvulas, selUnidad, selEscalon];

function sincronizarConfigNA() {
  selectoresConfig.forEach(sel => {
    const optNA = sel.querySelector('option[value="NA"]');
    if (sel.value && sel.value !== 'NA') {
      if (optNA) optNA.remove();
    } else if (!optNA) {
      const nuevaNA = document.createElement('option');
      nuevaNA.value = 'NA';
      nuevaNA.textContent = 'N/A';
      sel.insertBefore(nuevaNA, sel.firstChild);
      sel.value = 'NA';
    }
  });

  const listo = selectoresConfig.every(sel => sel.value && sel.value !== 'NA');
  if (zonaTrabajo) {
    zonaTrabajo.classList.toggle('oculto', !listo);
  }
  return listo;
}

selectoresConfig.forEach(el => {
  el.addEventListener('change', () => {
    const listo = sincronizarConfigNA();
    if (!listo) return;
    if (el === selCilindros || el === selBancos || el === selValvulas || cuerpoValvulas.children.length === 0) {
      construirTabla();
    } else {
      recalcularTodo();
      calcularBuzoSinNumero();
    }
  });
});

[selModo, admMin, admMax, admIdeal, escMin, escMax, escIdeal].forEach(el => {
  el.addEventListener('input', () => { if (sincronizarConfigNA()) { recalcularTodo(); calcularBuzoSinNumero(); } });
  el.addEventListener('change', () => { if (sincronizarConfigNA()) { recalcularTodo(); calcularBuzoSinNumero(); } });
});

cuerpoValvulas.addEventListener('input', (e) => {
  const tr = e.target.closest('.fila-valvula');
  if (tr) {
    const todasLasFilas = Array.from(document.querySelectorAll('.fila-valvula'));
    const indiceFila = todasLasFilas.indexOf(tr);

    if (e.target.classList.contains('in-luz')) {
      if (tr.dataset.pendienteRemedir === 'true' && e.target.value !== '') {
        delete tr.dataset.pendienteRemedir;
        e.target.placeholder = '0.00';
        actualizarAvisoRemedicion();
      }
    }

    if (e.target.classList.contains('in-buzo') || e.target.classList.contains('in-luz')) {
      sincronizarFilaSinNumeroDesdeTabla(tr, indiceFila);
    }
  }
  recalcularTodo();
});

cuerpoSinNumero.addEventListener('input', calcularBuzoSinNumero);

btnReset.addEventListener('click', () => {
  trabajoActualId = null;
  badgeTrabajoActual.textContent = t('badgeNuevo');
  badgeTrabajoActual.classList.remove('badge-guardado');
  [vehCliente, vehMarca, vehModelo, vehAnio, vehMotor, admMin, admMax, admIdeal, escMin, escMax, escIdeal].forEach(i => i.value = '');
  if (txtObservaciones) txtObservaciones.value = '';
  selModo.value = 'PENDIENTE';
  selectoresConfig.forEach(sel => {
    if (!sel.querySelector('option[value="NA"]')) {
      const nuevaNA = document.createElement('option');
      nuevaNA.value = 'NA';
      nuevaNA.textContent = 'N/A';
      sel.insertBefore(nuevaNA, sel.firstChild);
    }
    sel.value = 'NA';
  });
  cuerpoValvulas.textContent = '';
  cuerpoInventario.textContent = '';
  cuerpoSinNumero.textContent = '';
  cuerpoSinNumero.appendChild(crearFilaSinNumero());
  traducirFilasSinNumero();
  sincronizarConfigNA();
});

// Si cargan un trabajo desde MIS TRABAJOS, quitar N/A y mostrar tabla al instante
listaTrabajosGuardados.addEventListener('click', () => {
  setTimeout(sincronizarConfigNA, 0);
});

actualizarContadorTrabajos();
traducirFilasSinNumero();
if (sincronizarConfigNA()) {
  construirTabla();
}
window.addEventListener('load', () => {
  const splash = document.getElementById('pantalla-inicio');
  if (splash) {
    setTimeout(() => {
      splash.classList.add('ocultar');
      setTimeout(() => splash.remove(), 600);
    }, 3500);
  }
});
