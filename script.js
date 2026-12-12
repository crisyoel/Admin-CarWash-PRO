/* ==================================================
   PROYECTO: CAR WASH ADMIN PRO
   ARCHIVO: script.js
   ================================================== */

/* ==================================================
   CONTROL DE VERSIÓN OFICIAL - VERSIÓN 4.1
   ================================================== */
const STORAGE_KEY = 'admin_carwash_data_v3';
const SCRIPT_VERSION = 'v4.1-dic2026';

/* ==================================================
   ALERTAS PERSONALIZADAS
   ================================================== */

function showAppConfirm(message, onConfirm) {
    let modal = document.getElementById('appConfirmModal');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'appConfirmModal';
        modal.className = 'app-alert-overlay';
        modal.innerHTML = `
            <div class="app-alert-card" role="dialog" aria-modal="true" style="text-align: center;">
                <div class="app-alert-icon" style="background: rgba(239, 68, 68, 0.1); color: #ef4444; margin: 0 auto 16px auto;">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                </div>
                <div class="app-alert-title" style="margin-bottom: 8px;">Atención</div>
                <div class="app-alert-message" id="appConfirmMessage" style="margin-bottom: 24px; color: #64748b;"></div>
                <div style="display: flex; gap: 12px; width: 100%;">
                    <button type="button" id="appConfirmCancelBtn" class="btn" style="flex: 1; background: #f1f5f9; color: #334155; border: none; padding: 12px; border-radius: 8px; font-weight: 600; cursor: pointer;">Cancelar</button>
                    <button type="button" id="appConfirmOkBtn" class="btn" style="flex: 1; background: #0284c7; color: white; border: none; padding: 12px; border-radius: 8px; font-weight: 600; cursor: pointer;">Confirmar</button>
                </div>
            </div>`;
        document.body.appendChild(modal);
    }

    const msgElement = document.getElementById('appConfirmMessage');
    if (msgElement) msgElement.textContent = String(message ?? '');

    modal.classList.add('open');

    const okBtn = document.getElementById('appConfirmOkBtn');
    const cancelBtn = document.getElementById('appConfirmCancelBtn');

    // Limpiamos eventos anteriores clonando los botones
    const newOkBtn = okBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOkBtn, okBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

    newOkBtn.addEventListener('click', () => {
        modal.classList.remove('open');
        if (typeof onConfirm === 'function') onConfirm();
    });

    newCancelBtn.addEventListener('click', () => {
        modal.classList.remove('open');
    });
}
function showAppAlert(message) {
    let modal = document.getElementById('appAlertModal');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'appAlertModal';
        modal.className = 'app-alert-overlay';
        modal.innerHTML = `
            <div class="app-alert-card" role="alertdialog" aria-modal="true">
                <div class="app-alert-icon"><i class="fa-solid fa-circle-exclamation"></i></div>
                <div class="app-alert-title">Atención</div>
                <div class="app-alert-message"></div>
                <button type="button" class="app-alert-button" onclick="closeAppAlert()">Entendido</button>
            </div>`;
        document.body.appendChild(modal);
    }

    const msg = modal.querySelector('.app-alert-message');
    if (msg) msg.textContent = String(message ?? '');

    modal.classList.add('open');
}
function closeAppAlert() {
    document.getElementById('appAlertModal')?.classList.remove('open');
}

// Sobrescribimos el alert nativo
window.alert = showAppAlert;
console.log('✅ Alert personalizado cargado correctamente');

/* ==================================================
   SELECTORES PERSONALIZADOS
   Evita el selector nativo de Android y mantiene un
   diseño uniforme en toda la aplicación.
   ================================================== */
function abrirSelectorPersonalizado(select) {
    if (!select || select.disabled || select.classList.contains('is-hidden')) return;

    const opciones = Array.from(select.options).filter(o => !o.disabled);
    if (!opciones.length) return;

    let overlay = document.getElementById('customSelectModal');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'customSelectModal';
        overlay.className = 'custom-select-overlay';
        document.body.appendChild(overlay);
    }

    const titulo = select.getAttribute('data-select-title') || 'Seleccionar opción';
    const valorActual = String(select.value || '');

    overlay.innerHTML = `
        <div class="custom-select-card" role="dialog" aria-modal="true">
            <div class="custom-select-header">
                <div class="custom-select-title">${escapeHtml(titulo)}</div>
                <button type="button" class="custom-select-close" aria-label="Cerrar">&times;</button>
            </div>
            <div class="custom-select-options">
                ${opciones.map((op, i) => `
                    <button type="button" class="custom-select-option ${String(op.value) === valorActual ? 'selected' : ''}" data-value="${escapeHtml(String(op.value))}">
                        <span>${escapeHtml(op.textContent || '')}</span>
                        <span class="custom-select-check">${String(op.value) === valorActual ? '<i class="fa-solid fa-check"></i>' : ''}</span>
                    </button>
                `).join('')}
            </div>
            <button type="button" class="custom-select-cancel">Cancelar</button>
        </div>`;

    overlay.classList.add('open');
    document.body.classList.add('custom-select-open');

    const cerrar = () => {
        overlay.classList.remove('open');
        document.body.classList.remove('custom-select-open');
    };

    overlay.querySelector('.custom-select-close')?.addEventListener('click', cerrar);
    overlay.querySelector('.custom-select-cancel')?.addEventListener('click', cerrar);

    overlay.querySelectorAll('.custom-select-option').forEach(btn => {
        btn.addEventListener('click', () => {
            select.value = btn.dataset.value ?? '';
            select.dispatchEvent(new Event('change', { bubbles: true }));
            select.dispatchEvent(new Event('input', { bubbles: true }));
            select.focus({ preventScroll: true });
            cerrar();
            clearFieldError(select);
        });
    });

    overlay.addEventListener('click', function onOverlayClick(ev) {
        if (ev.target === overlay) {
            cerrar();
            overlay.removeEventListener('click', onOverlayClick);
        }
    });
}
function inicializarSelectoresPersonalizados() {
    document.querySelectorAll('select').forEach(select => {
        if (select.dataset.customSelectReady === '1') return;

        select.dataset.customSelectReady = '1';

        select.setAttribute(
            'data-select-title',
            select.getAttribute('data-select-title') ||
            (
                select.id === 'recordPista' ? 'Seleccionar Pista' :
                select.id === 'recordTipoVehiculo' || select.id === 'expressTipoVehiculo' ? 'Tipo de Vehículo' :
                select.id === 'recordLavador' || select.id === 'expressLavador' || select.id === 'gastoLavador' ? 'Seleccionar Lavador' :
                select.id === 'expressTipoLavado' ? 'Tipo de Lavado' :
                select.id === 'gastoTipo' ? 'Destino de la salida' :
                'Seleccionar opción'
            )
        );

        /*
         * IMPORTANTE:
         * El select real queda solamente para guardar el valor.
         * No permitimos que Android reciba el toque directamente,
         * porque eso abre el selector nativo gris.
         */
        select.style.pointerEvents = 'none';

        const contenedor = select.parentElement;

        if (!contenedor) return;

        contenedor.style.cursor = 'pointer';
        contenedor.dataset.customSelectTrigger = '1';

        contenedor.addEventListener('click', function(ev) {
            if (select.disabled || select.classList.contains('is-hidden')) return;

            ev.preventDefault();
            ev.stopPropagation();

            abrirSelectorPersonalizado(select);
        });
    });
}
document.addEventListener('DOMContentLoaded', inicializarSelectoresPersonalizados);

/* ==================================================
   ERRORES DE CAMPO
   Lleva al usuario al campo exacto y muestra el mensaje
   debajo del mismo, sin alertas de pantalla completa.
   ================================================== */
function clearFieldError(field) {
    if (!field) return;
    field.classList.remove('field-error');
    const old = field.closest('.form-group, .gasto-destino-row, .relative-container')?.querySelector('.field-error-message[data-for="' + field.id + '"]');
    if (old) old.remove();
}
function showFieldError(field, message) {
    if (!field) return;

    clearFieldError(field);
    field.classList.add('field-error');

    const holder = field.closest('.form-group, .gasto-destino-row') || field.parentElement;
    if (!holder) return;

    const msg = document.createElement('div');
    msg.className = 'field-error-message';
    msg.dataset.for = field.id || '';
    msg.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${escapeHtml(message)}`;
    holder.appendChild(msg);

    field.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => field.focus({ preventScroll: true }), 220);
}

/* Captura validaciones nativas para mostrar el mismo mensaje compacto
   debajo del campo y llevar al usuario hasta él. */
document.addEventListener('invalid', function(ev) {
    const field = ev.target;
    if (!field || !field.id) return;

    ev.preventDefault();

    const mensajes = {
        recordPlaca: 'Placa obligatoria',
        recordLavador: 'Seleccione un Lavador',
        expressLavador: 'Seleccione un Lavador',
        gastoConcepto: 'Indique el motivo',
        gastoMonto: 'Indique un monto válido',
        ingresoConcepto: 'Indique el motivo',
        ingresoMonto: 'Indique un monto válido',
        newLavadorName: 'Ingrese el nombre del Lavador',
        newItemName: 'Ingrese el nombre del artículo',
        newItemStock: 'Indique el stock inicial',
        cajaInicialInput: 'Indique el monto inicial de Caja',
        clienteModalName: 'Ingrese el nombre del cliente'
    };

    showFieldError(field, mensajes[field.id] || 'Este campo es obligatorio');
}, true);
document.addEventListener('input', function(ev) {
    if (ev.target?.classList?.contains('field-error')) clearFieldError(ev.target);
});
document.addEventListener('change', function(ev) {
    if (ev.target?.classList?.contains('field-error')) clearFieldError(ev.target);
});

/* Matriz de tarifas estándar por tipo de vehículo y servicio */
const TARIFA_MATRIZ = {
    'SEDAN': {
        'Completo': 6.00,
        'Sencillo': 5.00,
        'Fuera': 4.00,
        'Interior': 4.00,
        'Motor': 10.00
    },

    'CAMIONETA_CHICA': {
        'Completo': 7.00,
        'Sencillo': 6.00,
        'Fuera': 4.00,
        'Interior': 4.00,
        'Motor': 10.00
    },

    'CAMIONETA_MEDIANA': {
        'Completo': 8.00,
        'Sencillo': 7.00,
        'Fuera': 5.00,
        'Interior': 4.00,
        'Motor': 10.00
    },

    'CAMIONETA_GRANDE': {
        'Completo': 9.00,
        'Sencillo': 8.00,
        'Fuera': 6.00,
        'Interior': 5.00,
        'Motor': 10.00
    },

    'PICKUP': {
        'Completo': 9.00,
        'Sencillo': 8.00,
        'Fuera': 6.00,
        'Interior': 5.00,
        'Motor': 10.00
    },

    'EXCLUSIVO': {
        'Completo': 10.00,
        'Sencillo': 9.00,
        'Fuera': 7.00,
        'Interior': 5.00,
        'Motor': 10.00
    },
  
    'MOTO': {
        'Completo': 4.00
    }
};

/* ==================================================
   SECCIÓN: MAPPING Y NORMALIZACIÓN DE COLORES CSS
   ================================================== */
function getCarColorClass(colorStr) {
    if (!colorStr) return 'badge-car-default';

    const c = colorStr.toString().toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    if (c.includes('negro') || c.includes('humo')) return 'badge-car-negro';
    if (c.includes('blanc') || c.includes('perla')) return 'badge-car-blanco';
    if (c.includes('gris') || c.includes('plata') || c.includes('silver')) return 'badge-car-gris';
    if (c.includes('moca') || c.includes('chocolate') || c.includes('cafe') || c.includes('marron')) return 'badge-car-chocolate';
    if (c.includes('crema') || c.includes('beige') || c.includes('champagne')) return 'badge-car-crema';
    if (c.includes('agua')) return 'badge-car-verde-agua';
    if (c.includes('verde')) return 'badge-car-verde';
    if (c.includes('celeste')) return 'badge-car-celeste';
    if (c.includes('azul') || c.includes('navy')) return 'badge-car-azul';
    if (c.includes('rosad') || c.includes('rosa') || c.includes('fucsia')) return 'badge-car-rosado';
    if (c.includes('rojo') || c.includes('vino') || c.includes('granate')) return 'badge-car-rojo';
    if (c.includes('amarill') || c.includes('dorad')) return 'badge-car-amarillo';
    if (c.includes('naranj')) return 'badge-car-naranja';
    if (c.includes('morad') || c.includes('violeta')) return 'badge-car-morado';

    return 'badge-car-default';
}

/* ==================================================
   SECCIÓN: CÁLCULOS Y REPARTO DE COMISIONES Y PROPINAS
   ================================================== */
function splitMonto(monto) {
    const m = parseFloat(monto) || 0;
    if (m === 0) return { lavador: 0, adminBruto: 0, subadmin: 0, adminNeto: 0 };

    let mitad = m / 2;
    let lavador = Math.ceil(mitad); // Redondeo a favor del lavador
    let adminBruto = m - lavador;

    let subadmin = adminBruto >= 1.00 ? 1.00 : adminBruto;
    let adminNeto = Math.max(0, adminBruto - subadmin);

    return {
        lavador: lavador,
        adminBruto: adminBruto,
        subadmin: subadmin,
        adminNeto: adminNeto
    };
}
function getMontoCobro(r) {
    const monto = Math.max(0, parseFloat(r?.monto) || 0);
    const descuento = Math.min(monto, Math.max(0, parseFloat(r?.descuento) || 0));
    const propina = Math.max(0, parseFloat(r?.propina) || 0);
    return Math.max(0, monto - descuento) + propina;
}

// Importe que realmente corresponde a Yappy, compartido por el resumen y el modal.
function getMontoYappy(r) {
    const metodo = String(r?.formaPago || r?.metodoPago || '').trim().toLowerCase();
    if (metodo === 'mixto') {
        return Math.max(0, parseFloat(r?.montoYappyMixto) || 0);
    }
    if (metodo === 'yappy' || metodo === 'yape') {
        return getMontoCobro(r); // Incluye descuento y propina con el mismo criterio de Caja.
    }
    return 0;
}

// Orden cronológico por momento del cobro (no por hora de registro del vehículo).
function getFechaOrdenPago(r) {
    const cobroAt = Number(r?.horaCobroAt);
    if (Number.isFinite(cobroAt) && cobroAt > 0) return cobroAt;

    // Compatibilidad con cobros antiguos que guardaban horaCobro, pero no horaCobroAt.
    const fechaHoraCobro = r?.fecha && r?.horaCobro
        ? Date.parse(`${r.fecha} ${r.horaCobro}`)
        : NaN;
    if (Number.isFinite(fechaHoraCobro)) return fechaHoraCobro;

    return Number(r?.registroAt) || 0;
}
function calculateGlobalTotals() {
    const ganadoPorLavador = {}, propinasPorLavador = {}, totalLavadorConPropina = {}, autosPorLavador = {}, adminBrutoPorLavador = {};
    let totalLav = 0, totalProp = 0, totalAdminBruto = 0, totalSub = 0;

    if (Array.isArray(appData.lavadores)) {
        appData.lavadores.forEach(l => { 
            ganadoPorLavador[l] = 0; 
            propinasPorLavador[l] = 0;
            totalLavadorConPropina[l] = 0;
            autosPorLavador[l] = 0;
            adminBrutoPorLavador[l] = 0;
        });
    }

    const sumaBrutaPorLavador = {};
        appData.registros.forEach(r => {
        const lav = r.lavador || 'Sin Asignar';
        const montoAuto = parseFloat(r.monto) || 0;
        const propinaAuto = parseFloat(r.propina) || 0;

        if (montoAuto > 0 || propinaAuto > 0) {
            if (!sumaBrutaPorLavador[lav]) sumaBrutaPorLavador[lav] = 0;
            sumaBrutaPorLavador[lav] += montoAuto;

            if (!propinasPorLavador[lav]) propinasPorLavador[lav] = 0;
            propinasPorLavador[lav] += propinaAuto;

            if (!autosPorLavador[lav]) autosPorLavador[lav] = 0;

            // --- DETECCIÓN DE MOTOR PARA CONTAR COMO AUTO ADICIONAL ---
            const serviciosArray = r.serviciosArray || (r.servicio ? r.servicio.split('+').map(x => x.trim()) : []);
            const tieneMotor = serviciosArray.some(s => s.toLowerCase() === 'motor') || /\bmotor\b/i.test(r.servicio || '');

            // Si tiene motor, cuenta como 2 unidades (el auto + el motor)
            autosPorLavador[lav] += tieneMotor ? 2 : 1;

            const split = splitMonto(montoAuto);
            totalSub += split.subadmin;
        }
    });


    Object.keys(sumaBrutaPorLavador).forEach(lav => {
        const totalBrutoLavador = sumaBrutaPorLavador[lav];
        let mitad = totalBrutoLavador / 2;
        let lavadorGanancia = Math.ceil(mitad); 
        let propinaLavador = propinasPorLavador[lav] || 0;
        let gerenciaBruta = totalBrutoLavador - lavadorGanancia;

        ganadoPorLavador[lav] = lavadorGanancia;

        // MODIFICACIÓN: El lavador solo acumula su ganancia por lavado (comisión).
        // La propina NO se le suma a su cuenta por cobrar porque se le entrega en mano de inmediato.
        totalLavadorConPropina[lav] = lavadorGanancia; 

        adminBrutoPorLavador[lav] = gerenciaBruta;

        totalLav += lavadorGanancia;
        totalProp += propinaLavador;
        totalAdminBruto += gerenciaBruta;
    });


const yaPagado = typeof calcularPagosRealizados === 'function' ? calcularPagosRealizados() : {};
const prestamosPorLavador = {};

(appData.gastos || []).forEach(g => {
    if (g.tipoMovimiento === 'LAVADOR' && g.lavador) {
        prestamosPorLavador[g.lavador] =
            (prestamosPorLavador[g.lavador] || 0) + (parseFloat(g.monto) || 0);
    }
});

const pendiente = {};

Object.keys(totalLavadorConPropina).forEach(l => {
    const ganado = totalLavadorConPropina[l] || 0;
    const pagado = yaPagado[l] || 0;
    const prestamos = prestamosPorLavador[l] || 0;

    pendiente[l] = Math.max(0, ganado - pagado - prestamos);
});

    return {
        ganadoPorLavador, 
        propinasPorLavador,
        totalLavadorConPropina,
        autosPorLavador, 
        yaPagado,
        prestamosPorLavador,
        pendiente,
        totalLavadoresGanado: totalLav,
        totalPropinas: totalProp,
        // Al final de la jornada el total a saldar a lavadores es únicamente su ganancia acumulada
        totalLavadoresConPropinaSum: totalLav,
        totalAdminBruto, 
        totalSubadminEarn: totalSub,
        totalAdminNetEarn: Math.max(0, totalAdminBruto - totalSub)
    };
}
function getDefaultData() {
    return {
        cajaBase: 0.00,
        lavadores: [], 
        clientes: [
            { id: 'cli_general', name: 'Cliente General', phone: '6000-0000', descuento: 0, vehiculos: [], frecuente: false, protegido: true }
        ],
        vehiculosRegistry: {},
        registros: [], 
        inventario: [
            { id: 'inv_1', name: 'Shampoo para Autos', stock: 5 },
            { id: 'inv_2', name: 'Silicona de Tablero', stock: 3 },
            { id: 'inv_3', name: 'Cera Líquida', stock: 2 },
            { id: 'inv_4', name: 'Paños Microfibra', stock: 12 }
        ],
        gastos: [],
        ingresosExtras: [],
        pagosLavadores: [],
        cajaCerrada: false 
    };
}

let appData = loadData();
let montoModificadoManual = false;
let expressMontoModificadoManual = false;

/* ==================================================
   SECCIÓN: CARGA Y GUARDADO DE DATOS
   ================================================== */
function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
        return getDefaultData();
    }

    try {
        const data = JSON.parse(stored);
        const defaults = getDefaultData();

        if (!data || typeof data !== 'object') {
            return defaults;
        }

        if (!Array.isArray(data.lavadores)) data.lavadores = [];
        if (!Array.isArray(data.clientes)) data.clientes = defaults.clientes;
        if (!Array.isArray(data.registros)) data.registros = [];
        if (!Array.isArray(data.inventario)) data.inventario = defaults.inventario;
        if (!Array.isArray(data.gastos)) data.gastos = [];
        if (!Array.isArray(data.ingresosExtras)) data.ingresosExtras = [];
        if (!Array.isArray(data.pagosLavadores)) data.pagosLavadores = [];
        if (!data.vehiculosRegistry || typeof data.vehiculosRegistry !== 'object') {
            data.vehiculosRegistry = {};
        }

        if (data.cajaBase === undefined) data.cajaBase = 0;
        if (data.cajaCerrada === undefined) data.cajaCerrada = false;

        if (!data.clientes.some(c => c.name === 'Cliente General')) {
            data.clientes.unshift({
                id: 'cli_general',
                name: 'Cliente General',
                phone: '6000-0000',
                descuento: 0,
                vehiculos: [],
                frecuente: false,
                protegido: true
            });
        }

        const general = data.clientes.find(c => c.name === 'Cliente General');
        general.id = general.id || 'cli_general';
        general.descuento = parseFloat(general.descuento) || 0;
        general.vehiculos = Array.isArray(general.vehiculos) ? general.vehiculos : [];
        general.protegido = true;

        data.cajaBase = parseFloat(data.cajaBase) || 0;

        return data;
    } catch (error) {
        console.error('Error al cargar datos locales:', error);
        return getDefaultData();
    }
}

/* ==================================================
   SECCIÓN: SINCRONIZACIÓN INICIAL CON SUPABASE
   ================================================== */
async function sincronizarDatosInicialesSupabase() {
    try {
        const { data: sesionData, error: sesionError } =
            await supabaseClient.auth.getSession();

        if (sesionError) {
            console.error('Error al obtener sesión para sincronizar:', sesionError);
            return;
        }

        const usuario = sesionData?.session?.user;

        if (!usuario) {
            console.log('Sin sesión: no se sincronizan datos.');
            return;
        }

        console.log('Buscando datos en Supabase para:', usuario.id);

        const { data, error } = await supabaseClient
            .from('app_data')
            .select('data, schema_version')
            .eq('user_id', usuario.id)
            .maybeSingle();

        if (error) {
            console.error('Error al buscar datos en Supabase:', error);
            return;
        }

        // Si ya existen datos en la nube, estos son la fuente principal.
        if (data) {
            if (data.data && typeof data.data === 'object') {
                appData = data.data;

                // Guardamos también una copia local actualizada.
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(appData)
                );

                console.log('✅ Datos cargados desde Supabase.');
                updateUI();
                actualizarDisplayCajaBase();
            }

            return;
        }

        // Si no existe registro en la nube, creamos la primera copia.
        console.log('No existen datos en Supabase. Creando copia inicial...');

        const { error: insertError } = await supabaseClient
            .from('app_data')
            .insert({
                user_id: usuario.id,
                data: appData,
                schema_version: 3
            });

        if (insertError) {
            console.error('Error al crear datos iniciales en Supabase:', insertError);
            return;
        }

        console.log('✅ Datos v3.0 Pro guardados por primera vez en Supabase.');

    } catch (error) {
        console.error('Error inesperado en sincronización inicial:', error);
    }
}
function getClienteById(id) {
    if (!id) return null;
    return appData.clientes.find(c => c.id === id) || null;
}
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;',"\"":'&quot;'}[ch]));
}
function normalizarClienteVehiculos(cliente) {
    cliente.vehiculos = Array.isArray(cliente.vehiculos)
        ? cliente.vehiculos.map(p => String(p).trim().toUpperCase()).filter(Boolean)
        : [];
    cliente.vehiculos = [...new Set(cliente.vehiculos)];
}
function guardarAsociacionVehiculo(cliente, placa) {
    const p = String(placa || '').trim().toUpperCase();
    if (!p) return;
    normalizarClienteVehiculos(cliente);
    if (!cliente.vehiculos.includes(p)) cliente.vehiculos.push(p);
}
function removeAsociacionVehiculo(cliente, placa) {
    normalizarClienteVehiculos(cliente);
    cliente.vehiculos = cliente.vehiculos.filter(p => p !== String(placa).trim().toUpperCase());
}
async function saveData() {
    // 1. Guardado local inmediato para que la app responda al instante
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    updateUI();
    actualizarDisplayCajaBase();

    // 2. Respaldo automático en Supabase en la nube
    try {
        if (typeof supabaseClient === 'undefined') return;

        const { data: sesionData, error: sesionError } = await supabaseClient.auth.getSession();
        if (sesionError) {
            console.error('Error de sesión al sincronizar:', sesionError);
            return;
        }

        const usuario = sesionData?.session?.user;
        if (!usuario) {
            console.log('Sin sesión activa: los datos solo se guardaron localmente.');
            return;
        }

        // Subida o actualización en la tabla app_data de Supabase
        const { error: upsertError } = await supabaseClient
            .from('app_data')
            .upsert({
                user_id: usuario.id,
                data: appData,
                schema_version: 3,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id' });

        if (upsertError) {
            console.error('⚠️ Error al guardar en Supabase:', upsertError.message);
        } else {
            console.log('☁️ Datos respaldados en Supabase correctamente.');
        }
    } catch (err) {
        console.error('Error inesperado en la sincronización con Supabase:', err);
    }
}

/* ==================================================
   SECCIÓN: NAVEGACIÓN Y PESTAÑAS
   ================================================== */
/* Pestaña activa global para la vista de Autos */
let currentAutoTab = 'pista';

function switchView(viewName) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

    const vista = document.getElementById('view-' + viewName);
    if (vista) vista.classList.add('active');

    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const navIndex = {
    'lavadores': 0,
    'clientes': 1,
    'inicio': 2,
    'autos': 3,
    'caja': 4
};

    if (navIndex.hasOwnProperty(viewName)) {
        document.querySelectorAll('.nav-item')[navIndex[viewName]]?.classList.add('active');
    }

    if (viewName === 'reporte') {
        generateReportText();
    }

    if (viewName === 'caja') {
        renderIngresosExtrasList();
        renderGastosList();
        renderPagosCaja();
        renderCajaUI();
    }

    if (viewName === 'autos') {
        switchAutoTab(currentAutoTab || 'pendientes');
    } else {
        setFabVisibility(false);
    }

    window.scrollTo(0, 0);
}
function switchAutoTab(tab) {
    currentAutoTab = tab;

    const tabs = ['Pendientes', 'Pista', 'Pagados', 'Nuevo'];

    tabs.forEach(t => {
        const el = document.getElementById('autoTab' + t);
        if (el) el.style.display = 'none';

        const btn = document.getElementById('tabBtn' + t);
        if (btn) btn.classList.remove('active');
    });

    if (tab === 'pendientes') {
        document.getElementById('autoTabPendientes').style.display = 'block';
        document.getElementById('tabBtnPendientes')?.classList.add('active');

        setFabVisibility(true);

    } else if (tab === 'pista') {
        document.getElementById('autoTabPista').style.display = 'block';
        document.getElementById('tabBtnPista')?.classList.add('active');

        setFabVisibility(true);

    } else if (tab === 'pagados') {
        document.getElementById('autoTabPagados').style.display = 'block';
        document.getElementById('tabBtnPagados')?.classList.add('active');

        setFabVisibility(true);

    } else if (tab === 'nuevo') {
    document.getElementById('autoTabNuevo').style.display = 'block';

    setFabVisibility(false);

    switchFormSubTab('vehiculo');

    montoModificadoManual = false;
    onServiciosCheckboxChange();
    actualizarPrecioExpress();
}

    renderRecordsList();
}
function onExpressConfigChange() {
    expressMontoModificadoManual = false;
    actualizarPrecioExpress();
}

function onExpressMontoManualInput() {
    expressMontoModificadoManual = true;
}

// Cambio de Sub-pestañas en Formulario
function guardarRegistroFormulario(e) {
    if (currentFormSubTab === 'express') {
        guardarRegistroExpress(e);
        return;
    }
    saveAutoRecord(e);
}
function switchFormSubTab(subTabName) {
    currentFormSubTab = subTabName;

    const subTabs = ['vehiculo', 'servicio', 'express'];

    subTabs.forEach(s => {
        const btn = document.getElementById(
            `subTabBtn${s.charAt(0).toUpperCase() + s.slice(1)}`
        );

        const content = document.getElementById(
            `subTab${s.charAt(0).toUpperCase() + s.slice(1)}`
        );

        if (btn) btn.classList.remove('active');
        if (content) content.classList.add('is-hidden');
    });

    const activeBtn = document.getElementById(
        `subTabBtn${subTabName.charAt(0).toUpperCase() + subTabName.slice(1)}`
    );

    const activeContent = document.getElementById(
        `subTab${subTabName.charAt(0).toUpperCase() + subTabName.slice(1)}`
    );

    if (activeBtn) activeBtn.classList.add('active');
    if (activeContent) activeContent.classList.remove('is-hidden');

    // Visibilidad del buscador de clientes con descuento
    const clienteDescuento = document.querySelector('.cliente-registro-box');
    if (clienteDescuento) {
    clienteDescuento.classList.toggle('is-hidden', subTabName !== 'vehiculo');
}

    // Visibilidad y texto del botón Guardar
    const btnGuardar = document.getElementById('btnGuardarAuto');
    if (btnGuardar) {
    btnGuardar.classList.toggle('is-hidden', subTabName === 'vehiculo');

    btnGuardar.innerHTML = subTabName === 'express'
        ? '<i class="fa-solid fa-bolt"></i> Guardar Registro Express'
        : '<i class="fa-solid fa-floppy-disk"></i> Guardar Registro de Vehículo';
}

    if (subTabName === 'express') actualizarPrecioExpress();
}

// Animación del botón flotante
function setFabVisibility(visible) {
    const fabButton = document.getElementById('fabAddAuto');

    if (!fabButton) return;

    const estaOculto = fabButton.classList.contains('fab-hidden');
    const estaOcultandose = fabButton.classList.contains('fab-hiding');

    // MOSTRAR FAB
    if (visible) {

        if (!estaOculto && !estaOcultandose) {
            return;
        }

        fabButton.classList.remove('fab-hiding');
        fabButton.classList.remove('fab-hidden');

        void fabButton.offsetWidth;

        fabButton.classList.add('fab-showing');

        return;
    }

    // OCULTAR FAB
    if (estaOculto) {
        return;
    }

    if (estaOcultandose) {
        return;
    }

    fabButton.classList.remove('fab-showing');
    fabButton.classList.add('fab-hiding');

    setTimeout(() => {
        fabButton.classList.remove('fab-hiding');
        fabButton.classList.add('fab-hidden');
    }, 250);
}
function openFloatingRegister() {
    switchView('autos');
    resetAutoForm();
    switchAutoTab('nuevo');
}

/* ==================================================
   SECCIÓN: CÁLCULOS Y SERVICIOS
   ================================================== */
function calcularPagosRealizados() {
    const pagado = {};
    appData.lavadores.forEach(l => pagado[l] = 0);
    appData.pagosLavadores.forEach(p => { pagado[p.lavador] = (pagado[p.lavador]||0) + p.monto; });
    return pagado;
}
function calculatePreviewSplit(m) { return splitMonto(m); }
function calculatePreview() {
    const m = document.getElementById('recordMonto')?.value || 0;
    const p = parseFloat(document.getElementById('recordPropina')?.value) || 0;
    const s = calculatePreviewSplit(m);

    const elLav = document.getElementById('prevLavador');
    const elAdminBruto = document.getElementById('prevAdminBruto');
    const elProp = document.getElementById('prevPropina');

    if(elLav) elLav.textContent = `$${(s.lavador + p).toFixed(2)}`;
    if(elAdminBruto) elAdminBruto.textContent = `$${s.adminBruto.toFixed(2)}`;
    if(elProp) elProp.textContent = `$${p.toFixed(2)}`;
}
function onServiciosCheckboxChange() {
    if (montoModificadoManual) return;

    const sel = document.getElementById('recordTipoVehiculo');
    const input = document.getElementById('recordMonto');

    if (!input) return;

    const tipo = sel?.value || 'SEDAN';

    const servicioSeleccionado =
        document.querySelector('input[name="serviciosMulti"]:checked')?.value || 'Completo';

    // Precio base del tipo de lavado seleccionado
    let monto = TARIFA_MATRIZ[tipo]?.[servicioSeleccionado] || 0;

    // Lavado de motor como adicional
    const cbMotor = document.getElementById('servicioMotor')?.checked;

    if (cbMotor) {
        monto += 10;
    }

    input.value = monto.toFixed(2);

    calculatePreview();
}
function onTipoVehiculoChange() { montoModificadoManual = false; onServiciosCheckboxChange(); }

document.addEventListener('input', e => {
    if (e.target?.id === 'recordMonto') { montoModificadoManual = true; calculatePreview(); }
    if (e.target?.id === 'recordPropina') { calculatePreview(); }
});

/* =====================================
   SECCIÓN: GESTIÓN DE VEHÍCULOS Y PLACAS
   ================================== */
function onPlacaInput(val) {
    const placa = val.trim().toUpperCase();
    const badge = document.getElementById('placaStatusBadge');
    const drop = document.getElementById('placaSuggestions');
    const hist = document.getElementById('vehiculoHistorialContainer');

    // Si el input está vacío, limpiamos badge, historial y ocultamos la lista
    if (!placa) { 
        if (badge) { badge.textContent = 'Vehículo Nuevo'; badge.classList.remove('registered'); } 
        if (drop) { drop.innerHTML = ''; drop.style.display = 'none'; } 
        if (hist) hist.style.display = 'none'; 
        return; 
    }

    // Traemos la lista de todos los vehículos registrados en la base de datos
    const registros = Object.values(appData.vehiculosRegistry || {});

    // Filtramos exactamente como en Clientes: cualquier placa que COMIENCE o CONTENGA la letra/número
    const matches = registros.filter(v => 
        v.placa && v.placa.toUpperCase().includes(placa)
    );

    // MUESTRA EL DESPLEGABLE INMEDIATAMENTE DESDE LA PRIMERA LETRA
    if (matches.length > 0 && drop) {
        drop.innerHTML = '';
        matches.forEach(m => {
            const d = document.createElement('div');
            d.className = 'placa-suggestion-item';
            d.onclick = () => selectVehiculoFromSuggestion(m.placa);
            d.innerHTML = `<span><strong>${m.placa}</strong> - ${m.marca || ''} ${m.modelo || ''} (${m.propietario || 'Cliente General'})</span><i class="fa-solid fa-arrow-right" style="color:var(--primary);"></i>`;
            drop.appendChild(d);
        });
        drop.style.display = 'block'; // Fuerza a mostrar la lista flotante
    } else if (drop) {
        drop.innerHTML = '';
        drop.style.display = 'none';
    }

    // Detección automática en caso de coincidencia exacta completa
    const matchExacto = appData.vehiculosRegistry ? appData.vehiculosRegistry[placa] : null;

    if (matchExacto) {
        if (badge) { badge.textContent = 'Vehículo Registrado'; badge.classList.add('registered'); }
        autocompletarVehiculo(matchExacto);
    } else { 
        if (badge) { badge.textContent = 'Vehículo Nuevo'; badge.classList.remove('registered'); } 
        if (hist) hist.style.display = 'none'; 
    }
}

function toggleVehiculoHistorial() {
    const hist = document.getElementById('vehiculoHistorialContainer');
    if (hist) hist.classList.toggle('expanded');
}

document.addEventListener('click', e => {
    const d = document.getElementById('placaSuggestions'), i = document.getElementById('recordPlaca');
    if (d && i && !d.contains(e.target) && e.target !== i) d.style.display = 'none';
});
function selectVehiculoFromSuggestion(p) {
    const inputPlaca = document.getElementById('recordPlaca');
    if (inputPlaca) inputPlaca.value = p;

    const drop = document.getElementById('placaSuggestions');
    if (drop) drop.style.display = 'none';

    if (appData.vehiculosRegistry[p]) {
        const badge = document.getElementById('placaStatusBadge');
        if (badge) {
            badge.textContent = 'Vehículo Registrado';
            badge.classList.add('registered');
        }
        autocompletarVehiculo(appData.vehiculosRegistry[p]);
    }
}
function autocompletarVehiculo(v) {
    document.getElementById('recordMarca').value = v.marca||'';
    document.getElementById('recordModelo').value = v.modelo||'';
    document.getElementById('recordColor').value = v.color||'';
    if(document.getElementById('recordTipoVehiculo')) document.getElementById('recordTipoVehiculo').value = v.tipoVehiculo||'SEDAN';
    document.getElementById('recordPropietario').value = v.propietario||'Cliente General';
    document.getElementById('recordTelefono').value = v.telefono||'6000-0000';
    document.getElementById('recordFrecuente').checked = v.frecuente||false;
    document.getElementById('recordObservaciones').value = v.observaciones||'';
    const editIdInput = document.getElementById('editRecordId');
    if (!editIdInput || !editIdInput.value) { montoModificadoManual=false; onServiciosCheckboxChange(); }
    renderVehiculoHistorial(v.placa);
}
function renderVehiculoHistorial(placa) {
    const c = document.getElementById('vehiculoHistorialContainer'), cont = document.getElementById('vehiculoHistorialContent');
    if(!c || !cont) return;
    const v = appData.vehiculosRegistry[placa];
    if (!v?.historialVisitas?.length) {     c.classList.remove('expanded');     c.style.display = 'none';     return; }
    const vis = v.historialVisitas, ult = vis[vis.length-1];
    cont.innerHTML = `
        <div>• <strong>Visitas:</strong> ${vis.length}</div>
        <div>• <strong>Última Visita:</strong> ${ult.fecha} (${ult.timestamp})</div>
        <div>• <strong>Último Servicio:</strong> ${ult.servicio||'N/D'} ($${parseFloat(ult.monto).toFixed(2)})</div>
        <div>• <strong>Total Gastado:</strong> $${vis.reduce((a,b)=>a+(parseFloat(b.monto)||0)+(parseFloat(b.propina)||0),0).toFixed(2)}</div>
        <div>• <strong>Frecuente:</strong> ${v.frecuente?'SÍ ⭐':'NO'}</div>
    `;
    c.classList.remove('expanded'); c.style.display = 'block';
}
function asignarPista(valor) {
    const inputPista = document.getElementById('recordPista');
    if (inputPista) inputPista.value = valor;
}
function marcarFueraDePista(id) {
    if (appData.cajaCerrada) { alert('⚠️ Caja cerrada'); return; }
    const r = appData.registros.find(x => x.id === id);
    if (r) {
        r.pista = 'Fuera';
        r.salidaPistaAt = Date.now();
        const v = appData.vehiculosRegistry[r.auto];
        if (v) { const h = v.historialVisitas.find(x => x.id === r.id); if (h) h.pista = 'Fuera'; }
        saveData();
    }
}

/* ==================================================
   SECCIÓN: REGISTRO DE AUTOS Y RENDERS
   ================================================== */
function actualizarPrecioExpress() {
    if (expressMontoModificadoManual) return;
    const tipo = document.getElementById('expressTipoVehiculo')?.value || 'SEDAN';
    const servicio = document.getElementById('expressTipoLavado')?.value || 'Completo';
    const input = document.getElementById('expressMonto');

    if (!input) return;

    // Precio base del lavado
    let monto = TARIFA_MATRIZ[tipo]?.[servicio] || 0;

    // Lavado de motor como adicional
    const cbMotor = document.getElementById('expressServicioMotor')?.checked;

    if (cbMotor) {
        monto += 10;
    }

    input.value = `$${monto.toFixed(2)}`;
}
function guardarRegistroExpress(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (appData.cajaCerrada) {
        alert('⚠️ Caja cerrada');
        return;
    }

    const tipo = document.getElementById('expressTipoVehiculo')?.value || 'SEDAN';
    const servicio = document.getElementById('expressTipoLavado')?.value || 'Completo';
    const cbMotor = document.getElementById('expressServicioMotor')?.checked;
    const lav = document.getElementById('expressLavador')?.value || '';

    if (!lav) {
        showFieldError(document.getElementById('expressLavador'), 'Seleccione un Lavador');
        return;
    }

    // Cliente seleccionado
    const clienteId = document.getElementById('recordClienteId')?.value || '';
    const clienteSeleccionado = clienteId
        ? getClienteById(clienteId)
        : null;

    const clienteNombre = clienteSeleccionado?.name || '';
    const clienteTelefono = clienteSeleccionado?.phone || '';
    const descuento = Math.max(
        0,
        parseFloat(clienteSeleccionado?.descuento) || 0
    );

    // Vehículo seleccionado del cliente
    const placaCliente = document.getElementById('recordPlaca')?.value
        ?.trim()
        .toUpperCase() || '';

    const montoTexto = document.getElementById('expressMonto')?.value || '';
    const monto = parseFloat(montoTexto.replace('$', '')) || 0;

    if (monto <= 0) {
        alert('Precio inválido');
        return;
    }

    // Validar pista seleccionada
    const inputPista = document.getElementById('recordPista');

    const pistaVal = inputPista
        ? String(
            inputPista.options[inputPista.selectedIndex]?.value || ''
        ).trim()
        : '';

    if (!/^[1-6]$/.test(pistaVal)) {
        showFieldError(inputPista, 'Seleccione una Pista');
        return;
    }

    const nid = 'rec_' + Date.now();
    const fecha = new Date().toLocaleDateString();
    const hora = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });

    // Servicios seleccionados
    const serviciosArray = [servicio];

    if (cbMotor) {
        serviciosArray.push('Motor');
    }

    const servicioFinal = serviciosArray.join(' + ');

    // Guardar registro Express
    appData.registros.unshift({
        id: nid,
        tipoRegistro: 'EXPRESS',

        // Cliente y vehículo
        auto: placaCliente,
        tipoVehiculo: tipo,
        clienteId: clienteId,
        clienteName: clienteNombre || 'Registro Express',
        clienteNombre: clienteNombre || 'Registro Express',
        telefono: clienteTelefono,
        descuento: descuento,

        // Servicio
        servicio: servicioFinal,
        serviciosArray: serviciosArray,

        // Datos del lavado
        lavador: lav,
        pista: pistaVal,
        monto: monto,
        propina: 0,
        formaPago: 'Efectivo',
        estadoPago: 'PENDIENTE',
        fecha: fecha,
        timestamp: hora
    });

    saveData();
    resetAutoForm();
    switchFormSubTab('express');
    switchAutoTab('pista');
}
function saveAutoRecord(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (appData.cajaCerrada) { alert('⚠️ Caja cerrada'); return; }

    const editIdInput = document.getElementById('editRecordId');
    const editId = editIdInput ? editIdInput.value.trim() : '';

    const placaInput = document.getElementById('recordPlaca');
    const placa = placaInput ? placaInput.value.trim().toUpperCase() : '';
    if (!placa) { showFieldError(placaInput, 'Placa obligatoria'); return; }

    const marca = document.getElementById('recordMarca')?.value.trim() || '';
    const modelo = document.getElementById('recordModelo')?.value.trim() || '';
    const color = document.getElementById('recordColor')?.value.trim() || '';
    const tipo = document.getElementById('recordTipoVehiculo')?.value || 'SEDAN';
    const prop = document.getElementById('recordPropietario')?.value.trim() || 'Cliente General';
    const tel = document.getElementById('recordTelefono')?.value.trim() || '6000-0000';
    const frec = document.getElementById('recordFrecuente')?.checked || false;
    const obs = document.getElementById('recordObservaciones')?.value.trim() || '';
    const inputPista = document.getElementById('recordPista');
    const pistaVal = inputPista ? String(inputPista.options[inputPista.selectedIndex]?.value || '').trim() : '';

    // La opción "Pista" es solamente el estado neutral: no es una pista válida.
    if (!/^[1-6]$/.test(pistaVal)) {
        showFieldError(inputPista, 'Seleccione una Pista');
        return;
    }

    const radioServicio =
    document.querySelector('input[name="serviciosMulti"]:checked')?.value || 'Completo';

    const cbEspuma = document.getElementById('servicioEspuma')?.checked;
    const cbMotor = document.getElementById('servicioMotor')?.checked;

    let arr = [radioServicio];
    if (cbEspuma) arr.push('Espuma');
    if (cbMotor) arr.push('Motor');
    const srvStr = arr.join(' + ');

    const lav = document.getElementById('recordLavador')?.value || '';
    if (!lav) { showFieldError(document.getElementById('recordLavador'), 'Seleccione un Lavador'); return; }

    const monto = parseFloat(document.getElementById('recordMonto')?.value) || 0;
    const selectedClienteId = document.getElementById('recordClienteId')?.value.trim() || '';
    const selectedCliente = getClienteById(selectedClienteId);
    const clienteAsociado = selectedCliente && Array.isArray(selectedCliente.vehiculos) && selectedCliente.vehiculos.includes(placa) ? selectedCliente : null;
    if (selectedClienteId && !clienteAsociado) {
        alert('Seleccione un vehículo asociado al cliente o quite el cliente seleccionado.');
        return;
    }
    const descuento = clienteAsociado ? Math.max(0, parseFloat(selectedCliente.descuento) || 0) : 0;
    const clienteId = clienteAsociado ? clienteAsociado.id : '';
    const clienteNombre = clienteAsociado ? clienteAsociado.name : '';
    const clienteTelefono = clienteAsociado ? (clienteAsociado.phone || '') : '';
    if (clienteAsociado) {
        document.getElementById('recordDescuento').value = descuento.toFixed(2);
    } else if (document.getElementById('recordDescuento')) {
        document.getElementById('recordDescuento').value = '0';
    }
    const propina = parseFloat(document.getElementById('recordPropina')?.value) || 0;
    const fp = document.getElementById('recordFormaPago')?.value || 'Efectivo';
    const ep = document.getElementById('recordEstadoPago')?.value || 'PENDIENTE';
    const ahoraRegistro = new Date(); const registroAt = ahoraRegistro.getTime(); const fh = ahoraRegistro.toLocaleDateString(); const hr = ahoraRegistro.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});

    const propietarioFinal = clienteAsociado ? clienteAsociado.name : prop;
    const telefonoFinal = clienteAsociado ? clienteTelefono : tel;

    if (!appData.vehiculosRegistry[placa]) {
        appData.vehiculosRegistry[placa] = { placa,marca,modelo,color,tipoVehiculo:tipo,propietario:propietarioFinal,telefono:telefonoFinal,frecuente:frec,observaciones:obs,historialVisitas:[] };
    } else {
        Object.assign(appData.vehiculosRegistry[placa], { marca,modelo,color,tipoVehiculo:tipo,propietario:propietarioFinal,telefono:telefonoFinal,frecuente:frec,observaciones:obs });
    }

    const visita = { fecha:fh, timestamp:hr, registroAt, servicio:srvStr, serviciosArray:arr, monto, descuento, clienteId, clienteNombre, propina, lavador:lav, pista:pistaVal, formaPago:fp, estadoPago:ep };

    if (editId !== '') {
        const idx = appData.registros.findIndex(r => r.id === editId);
        if (idx !== -1) {
            const viejo = appData.registros[idx];
            appData.registros[idx] = { 
                ...viejo, 
                id: editId, 
                auto: placa, 
                tipoVehiculo: tipo, 
                clienteName: clienteNombre || prop, 
                clienteId,
                clienteNombre,
                telefono: clienteTelefono || tel, 
                servicio: srvStr, 
                serviciosArray: arr, 
                lavador: lav, 
                pista: pistaVal,
                monto, 
                descuento,
                propina,
                formaPago: fp, 
                estadoPago: ep, 
                fecha: fh, 
                timestamp: hr 
            };
            visita.id = editId;
            if (viejo.auto !== placa && appData.vehiculosRegistry[viejo.auto]) {
                appData.vehiculosRegistry[viejo.auto].historialVisitas = appData.vehiculosRegistry[viejo.auto].historialVisitas.filter(h => h.id !== editId);
            }
            if (!appData.vehiculosRegistry[placa].historialVisitas) {
                appData.vehiculosRegistry[placa].historialVisitas = [];
            }
            const h = appData.vehiculosRegistry[placa].historialVisitas;
            const hi = h.findIndex(x => x.id === editId);
            if (hi !== -1) h[hi] = visita; else h.push(visita);
            h.sort((a,b)=>new Date(a.fecha+' '+a.timestamp)-new Date(b.fecha+' '+b.timestamp));
        }
    } else {
        const nid = 'rec_' + Date.now(); 
        visita.id = nid;
        appData.registros.unshift({ id:nid, auto:placa, tipoVehiculo:tipo, clienteName:clienteNombre || prop, clienteId, clienteNombre, telefono:clienteTelefono || tel, servicio:srvStr, serviciosArray:arr, lavador:lav, pista:pistaVal, monto, descuento, propina, formaPago:fp, estadoPago:ep, fecha:fh, timestamp:hr, registroAt });
        appData.vehiculosRegistry[placa].historialVisitas.push(visita);
    }

    saveData(); 
    resetAutoForm();
    switchAutoTab('pendientes'); 
}
function resetAutoForm() {
    const form = document.getElementById('autoForm');
    if(form) form.reset();
    const editIdInput = document.getElementById('editRecordId');
    if(editIdInput) editIdInput.value = '';
    const titleText = document.getElementById('formTitleText');
    if(titleText) titleText.innerHTML = '<i class="fa-solid fa-circle-plus"></i> Registrar';
    const badge = document.getElementById('placaStatusBadge');
    if(badge) {
        badge.textContent='Vehículo Nuevo';
        badge.classList.remove('registered');
    }
    asignarPista('');
    const histContainer = document.getElementById('vehiculoHistorialContainer');
    if(histContainer) {     histContainer.classList.remove('expanded');     histContainer.style.display = 'none'; }
    const estadoPagoInput = document.getElementById('recordEstadoPago');
    if(estadoPagoInput) estadoPagoInput.value='PENDIENTE';
    const propinaInput = document.getElementById('recordPropina');
    if(propinaInput) propinaInput.value='0.00';
    const clienteIdInput = document.getElementById('recordClienteId');
    if(clienteIdInput) clienteIdInput.value='';
    const descuentoInput = document.getElementById('recordDescuento');
    if(descuentoInput) descuentoInput.value='0';
    const clienteSearch = document.getElementById('recordClienteSearch');
    if(clienteSearch) clienteSearch.value='';
    renderRegistroClienteSeleccionado();

    montoModificadoManual = false;

    const radioCompleto =
    document.querySelector('input[name="serviciosMulti"][value="Completo"]');

    if (radioCompleto) radioCompleto.checked = true;

    const cbMotor = document.getElementById('servicioMotor');
    if (cbMotor) cbMotor.checked = false;

    const cbExpressMotor = document.getElementById('expressServicioMotor');
    if (cbExpressMotor) cbExpressMotor.checked = false;

    onServiciosCheckboxChange();
    actualizarPrecioExpress();
}
function editRecord(id) {
    if (appData.cajaCerrada) { alert('⚠️ Caja cerrada'); return; }
    const r = appData.registros.find(x => x.id === id); if (!r) return;
    switchAutoTab('nuevo');

    const editIdInput = document.getElementById('editRecordId');
    if(editIdInput) editIdInput.value = r.id;

    const clienteEdit = getClienteById(r.clienteId || '');
    if (clienteEdit) {
        seleccionarClienteRegistro(clienteEdit.id);
    } else {
        limpiarClienteRegistro();
    }
    const descuentoEdit = document.getElementById('recordDescuento');
    if (descuentoEdit) descuentoEdit.value = Math.max(0, parseFloat(r.descuento) || 0).toFixed(2);

    const titleText = document.getElementById('formTitleText');
    if(titleText) titleText.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Editar Registro';

    const placaInput = document.getElementById('recordPlaca');
    if(placaInput) {
        placaInput.value = r.auto; 
        onPlacaInput(r.auto);
    }

    if(document.getElementById('recordTipoVehiculo')) document.getElementById('recordTipoVehiculo').value = r.tipoVehiculo||'SEDAN';

    const arr = r.serviciosArray || [r.servicio||'Completo'];
    const radioFuera = document.querySelector('input[name="serviciosMulti"][value="Fuera"]');
    const radioCompleto = document.querySelector('input[name="serviciosMulti"][value="Completo"]');
    if (arr.includes('Fuera') && radioFuera) radioFuera.checked = true;
    else if (radioCompleto) radioCompleto.checked = true;

    const cbEspuma = document.getElementById('servicioEspuma');
    if (cbEspuma) cbEspuma.checked = arr.includes('Espuma');

    const cbMotor = document.getElementById('servicioMotor');
    if (cbMotor) cbMotor.checked = arr.includes('Motor');

    const lavInput = document.getElementById('recordLavador');
    if(lavInput) lavInput.value = r.lavador;

    asignarPista(r.pista === 'Fuera' ? '' : (r.pista || ''));

    const montoInput = document.getElementById('recordMonto');
    if(montoInput) montoInput.value = parseFloat(r.monto).toFixed(2);

    const propinaInput = document.getElementById('recordPropina');
    if(propinaInput) propinaInput.value = parseFloat(r.propina || 0).toFixed(2);

    const formaPagoInput = document.getElementById('recordFormaPago');
    if(formaPagoInput) formaPagoInput.value = r.formaPago || 'Efectivo';

    const estadoPagoInput = document.getElementById('recordEstadoPago');
    if(estadoPagoInput) estadoPagoInput.value = r.estadoPago || 'PENDIENTE';

    montoModificadoManual = true; 
    calculatePreview();
}

/* ==================================================
   SECCIÓN: CONTADORES Y LISTAS
   ================================================== */
function updateAutoBadges() {
    const arrPendientes = appData.registros.filter(r => r.estadoPago === 'PENDIENTE' && r.pista === 'Fuera');
    const arrPista = appData.registros.filter(r => r.estadoPago === 'PENDIENTE' && r.pista !== 'Fuera');
    const arrPagados = appData.registros.filter(r => r.estadoPago === 'PAGADO');

    const bPend = document.getElementById('badgePendientes');
    const bPista = document.getElementById('badgePista');
    const bPag = document.getElementById('badgePagados');

    if (bPend) bPend.textContent = arrPendientes.length;
    if (bPista) bPista.textContent = arrPista.length;
    if (bPag) bPag.textContent = arrPagados.length;
}
function renderRecordsList() {
    updateAutoBadges();

    if (currentAutoTab === 'pendientes') {
        renderSubList('recordsListContainer', 'searchRecordInput', r => r.estadoPago === 'PENDIENTE' && r.pista === 'Fuera');
    } else if (currentAutoTab === 'pista') {
        renderSubList('recordsPistaListContainer', 'searchRecordInputPista', r => r.estadoPago === 'PENDIENTE' && r.pista !== 'Fuera');
    } else if (currentAutoTab === 'pagados') {
        renderSubList('recordsPagadosListContainer', 'searchRecordInputPagados', r => r.estadoPago === 'PAGADO');
    }
}
function renderSubList(containerId, searchInputId, filterFn) {
    const c = document.getElementById(containerId); 
    if (!c) return;

    const q = (document.getElementById(searchInputId)?.value || '').toLowerCase();
    const lista = appData.registros.filter(filterFn).filter(r => {
        const v = appData.vehiculosRegistry[r.auto] || {};
        return (r.auto || '').toLowerCase().includes(q) ||
               (v.marca || '').toLowerCase().includes(q) ||
               (v.modelo || '').toLowerCase().includes(q) ||
               (v.color || '').toLowerCase().includes(q) ||
               (r.lavador || '').toLowerCase().includes(q) ||
               (r.pista || '').toLowerCase().includes(q);
    });

    if (!lista.length) { 
        c.innerHTML = `<div class="empty-state"><i class="fa-solid fa-car-side"></i><p>Sin vehículos en esta categoría.</p></div>`; 
        return; 
    }

    c.innerHTML = '';
    lista.forEach(r => {
        const ok = r.estadoPago === 'PAGADO';
        const esExpress = r.tipoRegistro === 'EXPRESS';
        const v = appData.vehiculosRegistry[r.auto] || {};

        const etiquetasTipoVehiculo = {
            SEDAN: 'Sedán',
            CAMIONETA_CHICA: 'Camioneta Chica',
            CAMIONETA_MEDIANA: 'Camioneta Mediana',
            CAMIONETA_GRANDE: 'Camioneta Grande',
            PICKUP: 'Pickup',
            EXCLUSIVO: 'Exclusivo',
            MOTO: 'Moto'
        };
        const marcaModelo = (
            esExpress
                ? (etiquetasTipoVehiculo[r.tipoVehiculo] || 'Vehículo')
                : ([v.marca, v.modelo].filter(Boolean).join(' ') || 'Vehículo')
        ).toUpperCase();

        const carColorClass = esExpress ? 'car-color-default' : getCarColorClass(v.color).replace('badge-car-', 'car-color-');
        const iconoFrecuente = !esExpress && v.frecuente ? '<i class="fa-solid fa-star" style="color: #f59e0b; margin-right: 4px;"></i>' : '';

        const esFuera = r.pista === 'Fuera';
        const textoPista = esFuera ? 'Fuera de Pista' : ('Pista ' + r.pista);
        const colorPistaBg = esFuera ? '#f1f5f9' : '#e0f2fe';
        const colorPistaText = esFuera ? '#475569' : '#0369a1';
        const colorPistaBorder = esFuera ? '#cbd5e1' : '#bae6fd';
        const iconoPista = esFuera ? 'fa-road-circle-xmark' : 'fa-location-dot';

        const infoPista = `<span style="background-color: ${colorPistaBg}; color: ${colorPistaText}; border: 1px solid ${colorPistaBorder}; padding: 3px 8px; border-radius: 6px; font-weight: 700; font-size: 0.72rem; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap;"><i class="fa-solid ${iconoPista}" style="color: ${colorPistaText};"></i> ${textoPista}</span>`;

        const btnFueraPistaRapido = !esFuera ? `<button class="btn" onclick="marcarFueraDePista('${r.id}'); event.stopPropagation();" style="width: 28px; height: 22px; padding: 0; background: #f8fafc; border: 1px solid #cbd5e1; color: #475569; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; font-size: 0.8rem;" title="Sacar a fuera de pista"><i class="fa-solid fa-right-from-bracket"></i></button>` : '';

        const obs = !esExpress && v.observaciones 
            ? `<div style="background-color: #f3f4f6; color: #4b5563; font-size: 0.72rem; padding: 4px 8px; border-radius: 6px; margin-top: 6px; display: flex; align-items: center; gap: 6px; width: 100%;"><i class="fa-solid fa-note-sticky" style="color: #6b7280;"></i> <span><strong>Nota:</strong> ${v.observaciones}</span></div>` 
            : '';

        const badgeEstado = ok 
            ? `<span class="badge badge-paid" style="font-size: 0.65rem; padding: 2px 6px;"><i class="fa-solid fa-circle-check"></i> PAGADO</span>` 
            : `<span class="badge badge-pending" style="font-size: 0.65rem; padding: 2px 6px;"><i class="fa-solid fa-clock"></i> PENDIENTE</span>`;

        let badgePago = '';
        if (ok && r.formaPago) {
            const esYappy = r.formaPago === 'Yappy';
            const iconoFormaPago = esYappy ? 'fa-mobile-screen-button' : 'fa-hand-holding-dollar';
            const estiloEfectivo = !esYappy ? 'background-color: #d1fae5; color: #065f46; border: 1px solid #a7f3d0;' : '';
            badgePago = `<span class="badge ${esYappy?'badge-yappy':''}" style="font-size: 0.65rem; padding: 2px 6px; ${estiloEfectivo}"><i class="fa-solid ${iconoFormaPago}"></i> ${r.formaPago}</span>`;
        }

        const propinaVal = Math.max(0, parseFloat(r.propina) || 0);
        const descuentoVal = Math.min(
            Math.max(0, parseFloat(r.monto) || 0),
            Math.max(0, parseFloat(r.descuento) || 0)
        );

        const badgePropina = propinaVal > 0 
            ? `<span class="badge badge-tip"><i class="fa-solid fa-coins"></i> Propina: $${propinaVal.toFixed(2)}</span>` 
            : '';

        const badgeDescuento = descuentoVal > 0
            ? `<span class="badge badge-descuento"><i class="fa-solid fa-tag"></i> -$${descuentoVal.toFixed(2)}</span>`
            : '';

        const serviciosCard = Array.isArray(r.serviciosArray) && r.serviciosArray.length
            ? r.serviciosArray
            : String(r.servicio || 'Completo').split('+').map(x => x.trim()).filter(Boolean);
        const tieneMotor = serviciosCard.some(x => String(x).toLowerCase() === 'motor') || /\+\s*Motor/i.test(r.servicio || '');
        const servicioBase = serviciosCard.find(x => String(x).toLowerCase() !== 'motor' && String(x).toLowerCase() !== 'espuma') || 'Completo';
        const servicioLimpio = String(servicioBase).replace(/\s*\+\s*Espuma/gi, '').trim();
        const badgeMotor = tieneMotor
            ? `<span class="badge badge-motor"><i class="fa-solid fa-gears"></i> Motor</span>`
            : '';

        // Mostramos en la tarjeta únicamente el valor neto del servicio (sin incluir la propina visualmente)         
        const propinaParaTarjeta = (r.formaPago === 'Yappy' || r.formaPago === 'Yape') ? propinaVal : 0;        
        const totalCobradoVehiculo = Math.max(0, getMontoCobro(r) - propinaParaTarjeta);

        const accionCard = esExpress ? '' : `onclick="editRecord('${r.id}')"`;
        const tituloCard = esExpress ? '' : 'title="Haz clic para editar"';
        const identificadorCard = esExpress
            ? '<div class="record-plate"><i class="fa-solid fa-bolt"></i> EXPRESS</div>'
            : `<div class="record-plate"><i class="fa-solid fa-car"></i> ${r.auto}</div>`;

        c.innerHTML += `
                        <div class="record-card ${ok?'paid':'pending'} ${carColorClass}" ${accionCard} style="${esExpress ? '' : 'cursor: pointer;'}" ${tituloCard}>
                <div class="record-top">
                    <div class="record-client">${iconoFrecuente}${marcaModelo}</div>
                    ${identificadorCard}
                </div>
                <div class="record-details" style="display: flex; flex-direction: column; gap: 4px;">
                    <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                        <span><i class="fa-solid fa-soap"></i> ${servicioLimpio}</span>
                        ${badgeMotor}
                        <span><i class="fa-solid fa-user"></i> ${r.lavador || 'Sin Asignar'}</span>
                        <span><i class="fa-solid fa-clock"></i> ${r.timestamp}</span>
                    </div>
                    ${obs}
                </div>
                <div class="record-footer" style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                    <div style="display: flex; flex-direction: column; gap: 6px; align-items: flex-start;">
                        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                            <span class="record-amount" style="font-size: 1.3rem; font-weight: 800; color: #0f172a; line-height: 1;">$${totalCobradoVehiculo.toFixed(2)}</span>
                            ${badgeDescuento}
                            ${badgeEstado}
                            ${badgePago}
                            ${badgePropina}
                        </div>
                        <div style="display: flex; align-items: center; gap: 6px;">
                            ${infoPista}
                            ${btnFueraPistaRapido}
                        </div>
                    </div>
                    <div class="record-actions" style="display: flex; align-items: center;">
                        <button class="btn-icon ${ok?'primary':'success'}" onclick="solicitarTipoPago('${r.id}'); event.stopPropagation();" title="Cambiar estado de pago" style="width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center;"><i class="fa-solid ${ok?'fa-rotate-left':'fa-hand-holding-dollar'}" style="font-size: 0.95rem;"></i></button>
                    </div>
                </div>
            </div>`;
    });
}

let paymentModalRecordId = null;

function solicitarTipoPago(id) {
    const r = appData.registros.find(x => x.id === id);
    if (!r) return;

    if (r.estadoPago === 'PAGADO') {
        r.estadoPago = 'PENDIENTE';
        r.formaPago = '';
        saveData();
        return;
    }

    paymentModalRecordId = id;

    const montoServicio = document.getElementById('modalMontoServicio');
    const propinaInput = document.getElementById('modalInputPropina');
    const totalCobro = document.getElementById('modalMontoTotalCobro');
    const modal = document.getElementById('paymentModal');
    const infoDescuento = document.getElementById('modalInfoDescuento');

    const montoBruto = Math.max(0, parseFloat(r.monto) || 0);
    const descuento = Math.min(
        montoBruto,
        Math.max(0, parseFloat(r.descuento) || 0)
    );
    const montoNeto = Math.max(0, montoBruto - descuento);
    const propina = Math.max(0, parseFloat(r.propina) || 0);

    if (montoServicio) montoServicio.textContent = `$${montoBruto.toFixed(2)}`;

    if (infoDescuento) {
    if (descuento > 0) {

        infoDescuento.innerHTML = `<span><i class="fas fa-tags"></i> Descuento aplicado</span> <strong>-$${descuento.toFixed(2)}</strong>`;
        infoDescuento.style.display = 'flex';
    } else {
        infoDescuento.textContent = '';
        infoDescuento.style.display = 'none';
    }
}
    if (propinaInput) propinaInput.value = propina > 0 ? propina.toFixed(2) : '';
    if (totalCobro) totalCobro.textContent = `$${(montoNeto + propina).toFixed(2)}`;

    if (modal) modal.classList.add('open');
}
function actualizarTotalModalPago() {
    if (!paymentModalRecordId) return;
    const r = appData.registros.find(x => x.id === paymentModalRecordId);
    if (!r) return;

    const montoBruto = Math.max(0, parseFloat(r.monto) || 0);
    const descuento = Math.min(montoBruto, Math.max(0, parseFloat(r.descuento) || 0));
    const montoNeto = Math.max(0, montoBruto - descuento);
    const propina = Math.max(0, parseFloat(document.getElementById('modalInputPropina')?.value) || 0);
    const total = document.getElementById('modalMontoTotalCobro');

    if (total) total.textContent = `$${(montoNeto + propina).toFixed(2)}`;
}
function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) modal.classList.remove('open');
    paymentModalRecordId = null;
}
function confirmarPagoMetodo(metodo) {
    if (!paymentModalRecordId) return;
    const id = paymentModalRecordId;

    // El modal se cierra inmediatamente al confirmar Efectivo o Yappy.
    const modal = document.getElementById('paymentModal');
    if (modal) modal.classList.remove('open');

    registrarPagoModal(id, metodo);
}
function registrarPagoModal(id, metodo) {
    const r = appData.registros.find(x => x.id === id);
    if (!r) {
        closePaymentModal();
        return;
    }

    const propinaInput = document.getElementById('modalInputPropina');
    if (propinaInput) {
        r.propina = Math.max(0, parseFloat(propinaInput.value) || 0);
    }

    r.estadoPago = 'PAGADO';
    r.formaPago = metodo;

    // AQUÍ SE GUARDA LA HORA EXACTA DEL CLIC EN HORACOBRO
    const fechaCobro = new Date();
    r.horaCobro = fechaCobro.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    r.horaCobroAt = fechaCobro.getTime();

    closePaymentModal();
    saveData();
}

/* ==================================================
   MODAL: CONCILIACIÓN DE YAPPY (Sincronizado con CSS .open)
   ================================================== */
function openModalYappy() {
    const modal = document.getElementById('modalYappy');
    const container = document.getElementById('yappyListContainer');
    const totalEl = document.getElementById('yappyModalTotalMonto');
    const verificadosEl = document.getElementById('yappyModalVerificadosMonto');

    if (!modal) return;

    const registros = appData?.registros || appData?.autos || [];

    const pagosYappy = registros
        .filter(r => {
            const estado = String(r.estadoPago || r.estado || '').trim().toLowerCase();
            return getMontoYappy(r) > 0 &&
                (estado === 'pagado' || estado === 'completado' || estado === 'cobrado');
        })
        // El más reciente según el instante del COBRO siempre queda arriba.
        .sort((a, b) => getFechaOrdenPago(b) - getFechaOrdenPago(a));

    let totalYappySum = 0;
    let totalVerificadosSum = 0;

    if (container) container.innerHTML = '';

    if (pagosYappy.length === 0) {
        if (container) {
            container.innerHTML = `
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:2.5rem 1rem; text-align:center;">
                    <i class="fa-solid fa-mobile-screen-button" style="font-size:3rem; color:#cbd5e1; margin-bottom:12px;"></i>
                    <p style="font-size:0.85rem; color:#94a3b8; margin:0; font-weight:500;">
                        Sin pagos por Yappy.
                    </p>
                </div>
            `;
        }
    } else {
        pagosYappy.forEach(r => {
            const esMixto = String(r.formaPago || r.metodoPago || '').trim().toLowerCase() === 'mixto';
            const mMonto = Math.max(0, parseFloat(r.monto || r.precio || 0));
            const mPropina = Math.max(0, parseFloat(r.propina) || 0);
            // El modal utiliza exactamente el mismo cálculo que el total Yappy de la pantalla principal.
            const mTotal = getMontoYappy(r);
            const horaMostrar = r.horaCobro || r.hora || r.horaIngreso || 'N/A';

            totalYappySum += mTotal;

            if (r.yappyVerificado) {
                totalVerificadosSum += mTotal;
            }

            const mMontoInt = Math.floor(mMonto);
            const mPropinaInt = Math.floor(mPropina);

            const item = document.createElement('div');
            item.className = 'yappy-card-item';

            item.innerHTML = `
                <div class="yappy-item-info">
                    <div class="yappy-header-row">
                        <strong class="yappy-item-placa">${r.placa || r.auto || 'Sin Placa'}</strong>
                    </div>
                    <div class="yappy-sub-row" style="display:flex; align-items:center; gap:8px; margin-top:2px;">
                        ${esMixto
                            ? `<span class="yappy-item-desglose">Pago mixto · Yappy: $${mTotal.toFixed(2)}</span>`
                            : mPropina > 0
                                ? `<span class="yappy-item-desglose">Serv: $${mMontoInt} <i class="fa-solid fa-coins" style="margin-left:4px; margin-right:2px; color:#94a3b8;"></i>$${mPropinaInt}</span>`
                                : `<span class="yappy-item-desglose">${r.modelo || r.tipoVehiculo || 'Lavado General'}</span>`}
                        <span class="yappy-item-hora"><i class="fa-regular fa-clock"></i> ${horaMostrar}</span>
                    </div>
                </div>
                <div class="yappy-item-right">
                    <strong class="yappy-item-monto">$${mTotal.toFixed(2)}</strong>
                    <label class="yappy-checkbox-wrapper">
                        <input type="checkbox" ${r.yappyVerificado ? 'checked' : ''} onchange="toggleVerificadoYappy('${r.id}')" />
                        <span class="checkmark"></span>
                    </label>
                </div>
            `;

            if (container) container.appendChild(item);
        });
    }

    if (totalEl) totalEl.textContent = `$${totalYappySum.toFixed(2)}`;
    if (verificadosEl) verificadosEl.textContent = `$${totalVerificadosSum.toFixed(2)}`;

    modal.classList.remove('is-hidden', 'display-none', 'yappy-closing');

    // Permite que el navegador aplique primero el estado inicial.
    void modal.offsetWidth;

    modal.classList.add('open');
}
function closeModalYappy() {
    const modal = document.getElementById('modalYappy');

    if (!modal || modal.classList.contains('is-hidden')) return;
    if (modal.classList.contains('yappy-closing')) return;

    modal.classList.remove('open');
    modal.classList.add('yappy-closing');

    // Oculta el modal después de terminar la animación.
    setTimeout(() => {
        modal.classList.remove('yappy-closing');
        modal.classList.add('is-hidden');
    }, 300);
}
function toggleVerificadoYappy(id) {
    const registros = appData?.registros || appData?.autos || [];
    const registro = registros.find(r => String(r.id) === String(id));

    if (registro) {
        registro.yappyVerificado = !registro.yappyVerificado;
        if (typeof saveData === 'function') saveData();
        openModalYappy(); // Recarga la lista e incrementa los montos verificados
    }
}

/* ==================================================
   SECCIÓN: RESUMEN DE LAVADORES EN INICIO
   ================================================== */
function renderResumenLavadoresHome() {
    const contenedor = document.getElementById('homeLavadorList');
    if (!contenedor) return;

    if (!appData.lavadores || appData.lavadores.length === 0) {
        contenedor.innerHTML = '<p class="lavador-empty-msg">No hay lavadores registrados.</p>';
        return;
    }

    let html = '';
    let hayActivos = false;

    appData.lavadores.forEach(lavador => {
        const registrosLavador = (appData.registros || []).filter(r => r.lavador === lavador);
        let autosPagados = 0;
        let autosPendientes = 0;
        let totalBrutoLavador = 0;

        registrosLavador.forEach(r => {
            totalBrutoLavador += parseFloat(r.monto) || 0;
            if (r.estadoPago === 'PAGADO') autosPagados++;
            else autosPendientes++;
        });

        const totalAutos = autosPagados + autosPendientes;
        if (totalAutos === 0) return;
        hayActivos = true;

        const gananciaLavador = Math.ceil(totalBrutoLavador / 2);
        html += `
            <button type="button" class="lavador-payout-item home-lavador-clickable"
                data-home-lavador="${escapeHtml(lavador)}"
                aria-label="Ver autos lavados por ${escapeHtml(lavador)}">
                <span class="lavador-payout-info">
                    <span class="lavador-name-title">
                        <i class="fa-solid fa-user-check"></i>
                        <span>${escapeHtml(lavador)}</span>
                        <i class="fa-solid fa-chevron-right home-lavador-chevron"></i>
                    </span>
                    <span class="lavador-stats-text">
                        ${totalAutos} auto${totalAutos === 1 ? '' : 's'} - ${autosPendientes} pendiente${autosPendientes === 1 ? '' : 's'}
                    </span>
                </span>
                <span class="lavador-payout-right">
                    <span class="lavador-payout-amount">$${gananciaLavador.toFixed(2)}</span>
                    <span class="lavador-bruto-text">Total: $${totalBrutoLavador.toFixed(2)}</span>
                </span>
            </button>
        `;
    });

    if (!hayActivos) {
        contenedor.innerHTML = '<p class="lavador-empty-msg">No hay registros de autos lavados hoy</p>';
        return;
    }
    contenedor.innerHTML = html;
}

/* ==================================================
   DETALLE DE AUTOS POR LAVADOR - VISTA INICIO
   Usa timestamp/hora de registro y horaCobro ya guardados.
   La duración mostrada es el tiempo transcurrido hasta el cobro.
   ================================================== */
function formatoDuracionEntreHoras(registroAt, cobroAt) {
    const inicio = Number(registroAt);
    const fin = Number(cobroAt);

    if (!Number.isFinite(inicio) || !Number.isFinite(fin) ||
        inicio <= 0 || fin < inicio) {
        return '—';
    }

    const minutos = Math.floor((fin - inicio) / 60000);

    if (minutos < 60) {
        return `${minutos} min`;
    }

    const horas = Math.floor(minutos / 60);
    const restantes = minutos % 60;

    return restantes > 0
        ? `${horas} h ${restantes} min`
        : `${horas} h`;
}

function abrirDetalleAutosLavador(nombreLavador) {
    const lavador = String(nombreLavador || '');
    const registros = (appData.registros || [])
        .filter(r => (r.lavador || 'Sin Asignar') === lavador)
        .slice()
        .sort((a, b) => {
            const fa = String(a.fecha || '') + ' ' + String(a.timestamp || a.horaRegistro || '');
            const fb = String(b.fecha || '') + ' ' + String(b.timestamp || b.horaRegistro || '');
            return fb.localeCompare(fa);
        });

    let modal = document.getElementById('homeLavadorDetalleModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'homeLavadorDetalleModal';
        modal.className = 'home-lavador-modal';
        modal.innerHTML = `
            <section class="home-lavador-dialog" role="dialog" aria-modal="true" aria-labelledby="homeLavadorModalTitle">
                <header class="home-lavador-modal-header">
                    <div>
                        <span class="home-lavador-kicker"><i class="fa-solid fa-car-side"></i> ACTIVIDAD DEL LAVADOR</span>
                        <h3 id="homeLavadorModalTitle"></h3>
                        <p id="homeLavadorModalCount"></p>
                    </div>
                    <button type="button" class="home-lavador-close" aria-label="Cerrar" data-close-home-lavador>&times;</button>
                </header>
                <div class="home-lavador-list" id="homeLavadorModalList"></div>
            </section>`;
        document.body.appendChild(modal);

        modal.addEventListener('click', ev => {
            if (ev.target === modal || ev.target.closest('[data-close-home-lavador]')) {
                modal.classList.remove('open');
            }
        });
    }

    modal.querySelector('#homeLavadorModalTitle').textContent = lavador;
    modal.querySelector('#homeLavadorModalCount').textContent =
        `${registros.length} auto${registros.length === 1 ? '' : 's'} registrados`;

    const lista = modal.querySelector('#homeLavadorModalList');
    if (!registros.length) {
        lista.innerHTML = '<div class="home-lavador-empty">No hay autos registrados para este lavador.</div>';
    } else {
        lista.innerHTML = registros.map(r => {
            const placa = r.placa || r.auto || 'Sin placa';
            const tipo = r.tipoVehiculo || r.vehiculoTipo || 'Vehículo';
            const servicio = r.servicio || r.tipoLavado || 'Lavado';
            const monto = Math.max(0, parseFloat(r.monto) || 0);
            const descuento = Math.max(0, parseFloat(r.descuento) || 0);
            const horaRegistro = r.horaRegistro || r.timestamp || r.hora || '—';
            const horaCobro = r.horaCobro || 'Pendiente';
            const pagado = r.estadoPago === 'PAGADO';
            const duracion = pagado
                ? formatoDuracionEntreHoras(r.registroAt, r.horaCobroAt)
                : 'En espera de cobro';
            return `
                <article class="home-lavador-auto">
                    <div class="home-lavador-auto-top">
                        <div class="home-lavador-car">
                            <strong>${escapeHtml(placa)}</strong>
                            <small>${escapeHtml(tipo)} · ${escapeHtml(servicio)}</small>
                        </div>
                        <strong class="home-lavador-price">$${monto.toFixed(2)}</strong>
                    </div>
                    <div class="home-lavador-meta">
                        <span><i class="fa-regular fa-clock"></i> Registro <b>${escapeHtml(horaRegistro)}</b></span>
                        <span><i class="fa-solid fa-cash-register"></i> Cobro <b>${escapeHtml(horaCobro)}</b></span>
                        <span><i class="fa-solid fa-stopwatch"></i> Tiempo <b>${escapeHtml(duracion)}</b></span>
                        <span><i class="fa-solid fa-location-dot"></i> ${escapeHtml(r.pista ? 'Pista ' + r.pista : 'Sin pista')}</span>
                    </div>
                    <div class="home-lavador-status ${pagado ? 'is-paid' : 'is-pending'}">
                        <i class="fa-solid ${pagado ? 'fa-circle-check' : 'fa-hourglass-half'}"></i>
                        ${pagado ? 'Cobrado' : 'Pendiente de cobro'}
                        ${descuento > 0 ? `<span>Descuento -$${descuento.toFixed(2)}</span>` : ''}
                    </div>
                </article>`;
        }).join('');
    }
    modal.classList.add('open');
}

// Delegación: el resumen se vuelve a dibujar con updateUI(), por eso el clic
// se escucha en el contenedor estable y no en cada tarjeta individual.
document.addEventListener('click', function(ev) {
    const item = ev.target.closest('.home-lavador-clickable');
    if (item) abrirDetalleAutosLavador(item.dataset.homeLavador || '');
});

/* ==================================================
   SECCIÓN: ACTUALIZACIÓN DE INTERFAZ GENERAL (UI)
   ================================================== */
function renderCajaUI() {
    const containerReporte = document.getElementById('container-reporte-cierre');
    if (containerReporte) {
        if (appData.cajaCerrada) {
            containerReporte.classList.remove('hidden');
            containerReporte.style.display = 'block';
        } else {
            containerReporte.classList.add('hidden');
            containerReporte.style.display = 'none';
        }
    }
}
function updateUI() {
    const g = calculateGlobalTotals();

    // --- AQUÍ CALCULAMOS LAS UNIDADES CONTANDO EL MOTOR COMO DOBLE ---
    let totalUnidadesAtendidas = 0;
    appData.registros.forEach(r => {
        const serviciosArray = r.serviciosArray || (r.servicio ? r.servicio.split('+').map(x => x.trim()) : []);
        const tieneMotor = serviciosArray.some(s => s.toLowerCase() === 'motor') || /\bmotor\b/i.test(r.servicio || '');
        totalUnidadesAtendidas += tieneMotor ? 2 : 1;
    });

    const totAutos = totalUnidadesAtendidas; // Usamos este total calculado
    const pend = appData.registros.filter(r=>r.estadoPago==='PENDIENTE').length;

    const statAtendidos = document.getElementById('statAtendidos');
    const statPendientesCount = document.getElementById('statPendientesCount');
    if(statAtendidos) statAtendidos.textContent = totAutos; // Ahora mostrará 2 cuando tenga motor
    if(statPendientesCount) statPendientesCount.textContent = pend;

    let cobrado = 0, efectivo = 0, yappy = 0;
    appData.registros.forEach(r => {
        if (r.estadoPago === 'PAGADO') {
            const mTotalTransaccion = getMontoCobro(r); // Transacción total (Monto - Descuento + Propina)
            const propina = parseFloat(r.propina) || 0; 

            // Ingreso Real del Servicio
            const ingresoRealServicio = Math.max(0, mTotalTransaccion - propina);
            cobrado += ingresoRealServicio;

            // Formas de Pago: Efectivo, Yappy/Yape y pago mixto.
            const metodoPago = String(r.formaPago || r.metodoPago || '').trim().toLowerCase();
            if (metodoPago === 'efectivo') {
                efectivo += mTotalTransaccion;
            } else if (metodoPago === 'mixto') {
                efectivo += Math.max(0, parseFloat(r.montoEfectivoMixto) || 0);
                yappy += getMontoYappy(r);
            } else if (metodoPago === 'yappy' || metodoPago === 'yape') {
                yappy += getMontoYappy(r);
            }
        }
    });

    const ingEx = appData.ingresosExtras.reduce((s,i)=>s+(parseFloat(i.monto)||0),0);
    const gast = appData.gastos.reduce((s,g)=>s+(parseFloat(g.monto)||0),0);
    const pagLav = Object.values(g.yaPagado).reduce((s,v)=>s+v,0);

    // ==================================================
    // RESUMEN DIARIO EN TIEMPO REAL
    // ==================================================

    const hoy = new Date().toLocaleDateString();
    const descuentosClientesHoy = appData.registros
        .filter(r => esFechaDeHoy(r.fecha) && (parseFloat(r.descuento) || 0) > 0)
        .map(r => ({
            nombre: r.clienteNombre || r.clienteName || 'Cliente',
            monto: Math.min(
                Math.max(0, parseFloat(r.monto) || 0),
                Math.max(0, parseFloat(r.descuento) || 0)
            )
        }));

    const salidasAdminHoy = appData.gastos
        .filter(g => esSalidaAdministracion(g) && (!g.fecha || esFechaDeHoy(g.fecha)))
        .map(g => ({
            nombre: g.concepto || 'Administración',
            monto: Math.max(0, parseFloat(g.monto) || 0)
        }));

    const ajustesAdministracionHoy = [...descuentosClientesHoy, ...salidasAdminHoy];
    const totalDescuentos = ajustesAdministracionHoy.reduce((s, x) => s + x.monto, 0);

    // Rendimiento del día
    const rendimientoDia = g.totalAdminBruto;

    // Autos pendientes: monto neto que todavía falta por cobrar.
    const montoPendientes = appData.registros
        .filter(r => r.estadoPago === 'PENDIENTE')
        .reduce((s, r) => s + getMontoCobro(r), 0);

    // Total disponible antes de otras deducciones.
    const totalRendimientoMasCaja = rendimientoDia + (parseFloat(appData.cajaBase) || 0);

    // Efectivo final que queda para Administración.
    const efectivoParaAdministracion = Math.max(
        0,
        totalRendimientoMasCaja
        - montoPendientes
        - yappy
    );

    // Se descuentan las propinas entregadas en el acto en efectivo (- g.totalPropinas)
    const totalEnCaja = appData.cajaBase + efectivo + ingEx - gast - pagLav - g.totalPropinas;

    const statCobrado = document.getElementById('statCobrado');
    const cajaNetaEfectivo = document.getElementById('cajaNetaEfectivo');
    const earnAdmin = document.getElementById('earnAdmin');
    const earnSubAdmin = document.getElementById('earnSubAdmin');
    const earnLavadores = document.getElementById('earnLavadores');
    const earnPropinas = document.getElementById('earnPropinas');
    const earnEfectivo = document.getElementById('earnEfectivo');
    const earnYappy = document.getElementById('earnYappy');
    const statRendimientoAdmin = document.getElementById('statRendimientoAdmin');
    const statDescuentosTotal = document.getElementById('statDescuentosTotal');
    const statRendimientoMasCaja = document.getElementById('statRendimientoMasCaja');
    const statPendientesCountCard = document.getElementById('statPendientesCountCard');
    const statPendientesMonto = document.getElementById('statPendientesMonto');

    // CÁLCULO VISUAL EXCLUSIVO PARA DESGLOSE DE GANANCIAS ($1.00 x auto a Subadministración)
    const subAdminDesglose = totAutos * 1.00;
    const adminDesglose = g.totalAdminBruto - subAdminDesglose;

    if(statCobrado) statCobrado.textContent = `$${cobrado.toFixed(2)}`;
    if(cajaNetaEfectivo) cajaNetaEfectivo.textContent = `$${totalEnCaja.toFixed(2)}`;
    if(earnAdmin) earnAdmin.textContent = `$${adminDesglose.toFixed(2)}`;
    if(earnSubAdmin) earnSubAdmin.textContent = `$${subAdminDesglose.toFixed(2)}`;
    if(earnLavadores) earnLavadores.textContent = `$${g.totalLavadoresGanado.toFixed(2)}`;
    if(earnPropinas) earnPropinas.textContent = `$${g.totalPropinas.toFixed(2)}`;
    if(earnEfectivo) earnEfectivo.textContent = `$${efectivo.toFixed(2)}`;
    if(earnYappy) earnYappy.textContent = `$${yappy.toFixed(2)}`;

    if (statRendimientoAdmin) statRendimientoAdmin.textContent = `$${rendimientoDia.toFixed(2)}`;
    if (statDescuentosTotal) statDescuentosTotal.textContent = `$${totalDescuentos.toFixed(2)}`;
    if (typeof actualizarTickerDescuentos === 'function') actualizarTickerDescuentos();
    if (statRendimientoMasCaja) statRendimientoMasCaja.textContent = `$${totalRendimientoMasCaja.toFixed(2)}`;

        if (statPendientesCountCard) {
        statPendientesCountCard.textContent = `$${montoPendientes.toFixed(2)}`;
    }

    if (statPendientesMonto) {
        const totalPendientes = appData.registros.filter(r => r.estadoPago === 'PENDIENTE').length;
        statPendientesMonto.textContent = `${totalPendientes} auto${totalPendientes === 1 ? '' : 's'} por cobrar`;
    }

    const headerTotalBruto = document.getElementById('headerTotalBruto');
    if(headerTotalBruto) headerTotalBruto.textContent = `$${totalEnCaja.toFixed(2)}`;

    const widgetDinero = document.getElementById('cajaWidgetContainer');
    const tuBadgeOriginal = document.getElementById('cajaStatusBadge');

    const cardCierreOperativo = document.getElementById('cardCierreOperativo');
    const cajaCardTitle = document.getElementById('cajaCardTitle');
    const cajaCardDesc = document.getElementById('cajaCardDesc');
    const btnCerrarCaja = document.getElementById('btnCerrarCaja');

    if (widgetDinero && tuBadgeOriginal) {
        if (appData.cajaCerrada) {
            widgetDinero.style.display = 'none';   
            tuBadgeOriginal.style.display = 'flex';  

            if (cardCierreOperativo) cardCierreOperativo.style.border = '2px dashed var(--success)';
            if (cajaCardTitle) {
                cajaCardTitle.style.color = 'var(--success)';
                cajaCardTitle.innerHTML = '<i class="fa-solid fa-lock-open"></i> Apertura Operativa Diaria';
            }
            if (cajaCardDesc) cajaCardDesc.textContent = 'La caja se encuentra cerrada. Haz clic abajo para abrir las operaciones del día.';
            if (btnCerrarCaja) {
                btnCerrarCaja.className = 'btn btn-success-action btn-caja-dinamico';
                btnCerrarCaja.innerHTML = '<i class="fa-solid fa-lock-open"></i> ABRIR CAJA';
            }
        } else {
            widgetDinero.style.display = 'flex';   
            tuBadgeOriginal.style.display = 'none';  

            if (cardCierreOperativo) cardCierreOperativo.style.border = '2px dashed var(--danger)';
            if (cajaCardTitle) {
                cajaCardTitle.style.color = 'var(--danger)';
                cajaCardTitle.innerHTML = '<i class="fa-solid fa-lock"></i> Cierre Operativo Diario';
            }
            if (cajaCardDesc) cajaCardDesc.textContent = 'Al cerrar la caja se bloqueará el registro de nuevos autos, transacciones y salidas de caja hasta que reinicies el día.';
            if (btnCerrarCaja) {
                btnCerrarCaja.className = 'btn btn-danger-action btn-caja-dinamico';
                btnCerrarCaja.innerHTML = '<i class="fa-solid fa-lock"></i> CERRAR CAJA';
            }
        }
    }

    // ==================================================
    // CÁLCULO Y RENDERIZADO DE MÉTRICAS COMPLETAS DEL HOME
    // ==================================================
    const elEstrellaNombre = document.getElementById('statLavadorEstrellaNombre');
    const elEstrellaAutos = document.getElementById('statLavadorEstrellaAutos');
    const elFrecuentes = document.getElementById('statClientesFrecuentes');
    const elNuevos = document.getElementById('statClientesNuevos');

    const elTopServicio = document.getElementById('statTopServicio');
    const elTopServicioPct = document.getElementById('statTopServicioPorcentaje');
    const elTicketPromedio = document.getElementById('statTicketPromedio');
    const elUltimaTiempo = document.getElementById('statUltimaActividadTiempo');
    const elUltimaAuto = document.getElementById('statUltimaActividadAuto');
    const elUltimaDetalle = document.getElementById('statUltimaActividadDetalle');

    const registrosHoy = (appData && Array.isArray(appData.registros)) ? appData.registros : [];
    const totalAutos = registrosHoy.length;

    if (totalAutos === 0) {
        if (elEstrellaNombre) elEstrellaNombre.textContent = '--';
        if (elEstrellaAutos) elEstrellaAutos.textContent = '0 autos lavados';
        if (elFrecuentes) elFrecuentes.textContent = '0';
        if (elNuevos) elNuevos.textContent = '0';
        if (elTopServicio) elTopServicio.textContent = '--';
        if (elTopServicioPct) elTopServicioPct.textContent = '0% de las ventas';
        if (elTicketPromedio) elTicketPromedio.textContent = '$0.00';
        if (elUltimaTiempo) elUltimaTiempo.textContent = 'Sin registros hoy';
        if (elUltimaAuto) elUltimaAuto.textContent = 'Esperando vehículos...';
        if (elUltimaDetalle) elUltimaDetalle.textContent = '--';
    } else {
        let frecuentes = 0;
        let nuevos = 0;
        const conteoLavadores = {};
        const conteoServicios = {};
        let sumaMontosServicios = 0;

        const clientesRegistrados = (appData.clientes || []).filter(c => !c.protegido && c.id !== 'cli_general');

        registrosHoy.forEach(r => {
            const placaRaw = (r.auto || r.placa || r.plate || '').toString().toUpperCase().trim();
            const placaLimpia = placaRaw.replace(/[\s-]/g, '');
            const registry = appData.vehiculosRegistry || {};
            const vehiculo = registry[placaRaw] || registry[placaLimpia] || null;

            const clientePorId = r.clienteId
                ? clientesRegistrados.find(c => c.id === r.clienteId)
                : null;

            const nombreClienteRegistro = (r.clienteNombre || r.clienteName || vehiculo?.propietario || '').toString().trim().toLowerCase();
            const clientePorNombre = (!clientePorId && nombreClienteRegistro && nombreClienteRegistro !== 'cliente general' && nombreClienteRegistro !== 'registro express')
                ? clientesRegistrados.find(c => (c.name || '').toString().trim().toLowerCase() === nombreClienteRegistro)
                : null;

            const clientePorPlaca = (!clientePorId && !clientePorNombre && placaRaw)
                ? clientesRegistrados.find(c => Array.isArray(c.vehiculos) && c.vehiculos.some(p => {
                    const pUpper = String(p).toUpperCase().trim();
                    return pUpper === placaRaw || pUpper.replace(/[\s-]/g, '') === placaLimpia;
                }))
                : null;

            const esClienteRegistrado = Boolean(clientePorId || clientePorNombre || clientePorPlaca);
            const esVehiculoFrecuente = Boolean(
                vehiculo && (
                    vehiculo.frecuente === true ||
                    vehiculo.frecuente === 'true' ||
                    (Array.isArray(vehiculo.historialVisitas) && vehiculo.historialVisitas.length > 1)
                )
            );
            const esMarcaClienteFrecuente = Boolean(
                (clientePorId && clientePorId.frecuente) ||
                (clientePorNombre && clientePorNombre.frecuente) ||
                (clientePorPlaca && clientePorPlaca.frecuente)
            );

            if (esClienteRegistrado || esVehiculoFrecuente || esMarcaClienteFrecuente) {
                frecuentes++;
            } else {
                nuevos++;
            }

            const lavador = r.lavador || r.washerName || 'Sin Asignar';
            conteoLavadores[lavador] = (conteoLavadores[lavador] || 0) + 1;

            const servicio = r.servicio || r.tipoServicio || 'Completo';
            conteoServicios[servicio] = (conteoServicios[servicio] || 0) + 1;

            sumaMontosServicios += (parseFloat(r.monto) || 0);
        });

        let estrellaNombre = '--';
        let maxAutos = 0;
        for (const [nombre, cantidad] of Object.entries(conteoLavadores)) {
            if (cantidad > maxAutos) {
                maxAutos = cantidad;
                estrellaNombre = nombre;
            }
        }

        let topServicioNombre = '--';
        let maxServicios = 0;
        for (const [sNombre, sCantidad] of Object.entries(conteoServicios)) {
            if (sCantidad > maxServicios) {
                maxServicios = sCantidad;
                topServicioNombre = sNombre;
            }
        }
        const pctTopServicio = Math.round((maxServicios / totalAutos) * 100);
        const ticketPromedioEntero = Math.floor(sumaMontosServicios / totalAutos);

        const ultimoRegistro = registrosHoy[registrosHoy.length - 1];
        const placaUltimo = (ultimoRegistro.placa || ultimoRegistro.plate || 'Vehículo').toString().toUpperCase();
        const tipoUltimo = ultimoRegistro.tipoAuto || ultimoRegistro.modelo || 'Auto';
        const pistaUltimo = ultimoRegistro.pista ? `Pista ${ultimoRegistro.pista}` : 'En Espera';
        const horaUltimo = ultimoRegistro.hora || 'Hace un momento';

        if (elEstrellaNombre) elEstrellaNombre.textContent = estrellaNombre;
        if (elEstrellaAutos) elEstrellaAutos.textContent = `${maxAutos} auto${maxAutos !== 1 ? 's' : ''} lavado${maxAutos !== 1 ? 's' : ''}`;
        if (elFrecuentes) elFrecuentes.textContent = frecuentes;
        if (elNuevos) elNuevos.textContent = nuevos;

        if (elTopServicio) elTopServicio.textContent = topServicioNombre;
        if (elTopServicioPct) elTopServicioPct.textContent = `${pctTopServicio}% de las ventas`;

        if (elTicketPromedio) elTicketPromedio.textContent = `$${ticketPromedioEntero}.00`;

        if (elUltimaTiempo) elUltimaTiempo.textContent = horaUltimo;
        if (elUltimaAuto) elUltimaAuto.textContent = `${placaUltimo} (${tipoUltimo})`;
        if (elUltimaDetalle) elUltimaDetalle.textContent = `${ultimoRegistro.servicio || 'Servicio'} - ${pistaUltimo}`;
    }

    // 5. META DEL DÍA ($200.00 OBJETIVO)
    const OBJETIVO_META = 200.00;
    const totalServiciosRegistrados = appData.registros.reduce((acc, r) => {
        const montoServicio = parseFloat(r.monto) || 0;
        const descuentoServicio = parseFloat(r.descuento) || 0;
        return acc + Math.max(0, montoServicio - descuentoServicio); 
    }, 0);

    const pctMeta = Math.min(100, Math.round((totalServiciosRegistrados / OBJETIVO_META) * 100));

    const elMetaPorcentaje = document.getElementById('statMetaPorcentaje') || document.querySelector('.meta-porcentaje');
    const elMetaBarra = document.getElementById('statMetaBarra') || document.querySelector('.meta-barra');
    const elMetaActual = document.getElementById('statMetaActual') || document.querySelector('.meta-actual');
    const elMetaObjetivo = document.getElementById('statMetaObjetivo') || document.querySelector('.meta-objetivo');

    if (elMetaPorcentaje) elMetaPorcentaje.textContent = `${pctMeta}%`;
    if (elMetaBarra) elMetaBarra.style.width = `${pctMeta}%`;
    if (elMetaActual) elMetaActual.textContent = `$${totalServiciosRegistrados.toFixed(2)}`;
    if (elMetaObjetivo) elMetaObjetivo.textContent = `$${OBJETIVO_META.toFixed(2)}`;

    // ==================================================
    // RENDERIZADO Y ACTUALIZACIÓN DE SELECTS Y LISTAS
    // ==================================================
    if (typeof renderCajaUI === 'function') renderCajaUI();
    if (typeof renderRecordsList === 'function') renderRecordsList();
    if (typeof renderClientsList === 'function') renderClientsList();
    if (typeof renderLavadoresList === 'function') renderLavadoresList();
    if (typeof renderResumenLavadoresHome === 'function') renderResumenLavadoresHome();
    if (typeof renderInventarioList === 'function') renderInventarioList();
    if (typeof renderGastosList === 'function') renderGastosList();
    if (typeof renderIngresosExtrasList === 'function') renderIngresosExtrasList();
    if (typeof renderPagosCaja === 'function') renderPagosCaja();
    if (typeof populateSelects === 'function') populateSelects();
    if (typeof renderLavadoresSelect === 'function') renderLavadoresSelect();
}

/* ==================================================
   SECCIÓN: PAGOS Y LIQUIDACIÓN A LAVADORES
   ================================================== */
function pagarLavador(nombre, monto) {
    if (appData.cajaCerrada) { alert('⚠️ Caja cerrada'); return; }
    const m = parseFloat(monto) || 0;
    if (m <= 0) return;

    showAppConfirm(`¿Confirmas el pago de $${m.toFixed(2)} al lavador "${nombre}"?`, () => {
        appData.pagosLavadores.push({
            id: 'pag_' + Date.now(), 
            lavador: nombre, 
            monto: m,
            fecha: new Date().toLocaleDateString(),
            hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        saveData();
    });
}
function renderPagosCaja() {
    const c = document.getElementById('pagosLavadoresCaja');
    if (!c) return;

    const g = calculateGlobalTotals();

    if (!appData.lavadores.length) {
        c.innerHTML = '<p style="text-align:center;color:var(--gray-400);padding:10px;">Registra lavadores primero.</p>';
        return;
    }

    let html = '';


appData.lavadores.forEach(lav => {
        const gan = g.ganadoPorLavador[lav] || 0;
        const bruto = (appData.registros || []).reduce((total, r) => total + ((r.lavador || 'Sin Asignar') === lav ? (parseFloat(r.monto) || 0) : 0), 0);
        const pag = g.yaPagado[lav] || 0;
        const pen = g.pendiente[lav] || 0;
        const prestamo = g.prestamosPorLavador[lav] || 0;
        const cnt = g.autosPorLavador[lav] || 0;

        // Ocultar lavadores que no trabajaron y no tienen saldo pendiente
        if (cnt === 0 && pen <= 0) return;

        const puedePagar = pen > 0 && !appData.cajaCerrada;

        const btn = puedePagar
            ? ` <button class="btn" style="padding:6px 12px;font-size:0.8rem;width:auto;background:rgba(20,184,166,0.18);border:1px solid #14b8a6;color:#0d9488;font-weight:700;" onclick="pagarLavador('${lav}', ${pen.toFixed(2)})"><i class="fa-solid fa-hand-holding-dollar"></i> $${pen.toFixed(2)}</button>`
            : `<button class="btn" disabled style="padding:6px 12px;font-size:0.8rem;width:auto;background:var(--gray-200);color:var(--gray-500);border-color:var(--gray-200);opacity:1;cursor:default;"><i class="fa-solid fa-check"></i> $${pag.toFixed(2)}</button>`;

        html += `
            <div class="list-card">
                <div class="list-card-info">
                    <h4>${lav} <span style="font-size:0.7rem;color:var(--gray-400);">· ${cnt} ${cnt === 1 ? 'auto' : 'autos'}</span></h4>
                    <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:0.75rem;color:#94a3b8;font-weight:400 !important;">
    <span style="font-weight:400 !important;color:#94a3b8;">Total: $${bruto.toFixed(2)}</span>
    ${prestamo > 0 ? `<span style="font-weight:400 !important; background:rgba(239,68,68,0.10);padding:2px 5px; border-radius:8px; color:#dc2626; display:inline-block;">-$${prestamo.toFixed(2)}</span>` : ''}
</div>
                </div>
                ${btn}
            </div>`;
    });


    c.innerHTML = html;
}

/* ==================================================
   SECCIÓN: CIERRE Y CONTROL DE CAJA
   ================================================== */
function toggleCierreCaja() {
    appData.cajaCerrada = !appData.cajaCerrada;
    saveData();
    renderCajaUI();
    alert(appData.cajaCerrada ? '🔒 Caja cerrada. Ya puedes generar el reporte.' : '🔓 Caja reabierta.');
}
function actualizarDisplayCajaBase() {
    const d = document.getElementById('cajaBaseDisplay');
    if (d) d.textContent = `$${(appData.cajaBase||0).toFixed(2)}`;
}
function populateSelects() {
    const s = document.getElementById('recordLavador');
    const e = document.getElementById('expressLavador');

    if (s) {
        const act = s.value;
        s.innerHTML = '<option value="">Lavador</option>';
        appData.lavadores.forEach(l => s.innerHTML += `<option value="${l}">${l}</option>`);
        if (act && appData.lavadores.includes(act)) s.value = act;
    }

    if (e) {
        const actExpress = e.value;
        e.innerHTML = '<option value="">Lavador</option>';
        appData.lavadores.forEach(l => e.innerHTML += `<option value="${l}">${l}</option>`);
        if (actExpress && appData.lavadores.includes(actExpress)) e.value = actExpress;
    }
}

inicializarSelectoresPersonalizados();

/* ==================================================
   SECCIÓN: INGRESOS EXTRAS Y GASTOS
   ================================================== */
function addIngresoExtra(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (appData.cajaCerrada) { alert('⚠️ Caja cerrada'); return; }
    const c = document.getElementById('ingresoConcepto')?.value.trim();
    const m = parseFloat(document.getElementById('ingresoMonto')?.value)||0;
    if (c && m>0) {
        appData.ingresosExtras.push({ id:'inc_'+Date.now(), concepto:c, monto:m, timestamp:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) });
        document.getElementById('ingresoConcepto').value='';
        document.getElementById('ingresoMonto').value='';
        saveData();
    }
}
function deleteIngresoExtra(id) { if (appData.cajaCerrada) return; appData.ingresosExtras = appData.ingresosExtras.filter(i=>i.id!==id); saveData(); }
function renderIngresosExtrasList() {
    const c = document.getElementById('ingresosExtrasListContainer'); if (!c) return;
    if (!appData.ingresosExtras?.length) { c.innerHTML = '<p style="text-align:center;color:var(--gray-400);padding:10px;">Sin ingresos extra.</p>'; return; }
    c.innerHTML = '';
    appData.ingresosExtras.forEach(i => {
        c.innerHTML += `<div class="list-card" style="padding:10px 14px;"><div class="list-card-info"><h4 style="font-size:.9rem;">${i.concepto} <span style="font-size:0.7rem;color:var(--gray-400);">· ${i.timestamp}</span></h4></div><div style="display:flex;gap:10px;align-items:center;"><strong style="color:var(--success);">$${parseFloat(i.monto).toFixed(2)}</strong><button class="btn-icon danger" style="width:28px;height:28px;" onclick="deleteIngresoExtra('${i.id}')"><i class="fa-solid fa-trash"></i></button></div></div>`;
    });
}
function actualizarDestinoGasto() {
    const tipo = document.getElementById('gastoTipo')?.value || 'GENERAL';
    const lavador = document.getElementById('gastoLavador');
    if (!lavador) return;

    if (tipo === 'LAVADOR') {
        lavador.classList.remove('is-hidden');
        const actual = lavador.value;
        lavador.innerHTML = '<option value="">Lavador</option>';
        (appData.lavadores || []).forEach(l => {
            lavador.innerHTML += `<option value="${String(l).replace(/"/g, '&quot;')}">${String(l).replace(/</g, '&lt;')}</option>`;
        });
        if (actual && (appData.lavadores || []).includes(actual)) lavador.value = actual;
    } else {
        lavador.value = '';
        lavador.classList.add('is-hidden');
    }
}
function addGasto(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (appData.cajaCerrada) { alert('⚠️ Caja cerrada'); return; }

    const c = document.getElementById('gastoConcepto')?.value.trim();
    const m = parseFloat(document.getElementById('gastoMonto')?.value) || 0;
    const tipoMovimiento = document.getElementById('gastoTipo')?.value || 'GENERAL';
    const lavador = document.getElementById('gastoLavador')?.value || '';

    if (!c || m <= 0) {
        alert('Indique el motivo y un monto válido.');
        return;
    }

    if (tipoMovimiento === 'LAVADOR' && !lavador) {
        alert('Seleccione el Lavador al que se le entregó el dinero.');
        return;
    }

    appData.gastos.push({
        id: 'exp_' + Date.now(),
        concepto: c,
        monto: m,
        tipoMovimiento: tipoMovimiento,
        lavador: lavador,
        fecha: new Date().toLocaleDateString(),
        timestamp: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
    });

    document.getElementById('gastoConcepto').value = '';
    document.getElementById('gastoMonto').value = '';
    const gastoTipo = document.getElementById('gastoTipo');
    if (gastoTipo) gastoTipo.value = 'GENERAL';
    actualizarDestinoGasto();
    saveData();
}
function deleteGasto(id) { if (appData.cajaCerrada) return; appData.gastos = appData.gastos.filter(g=>g.id!==id); saveData(); }
function renderGastosList() {
    const c = document.getElementById('gastosListContainer');
    if (!c) return;
    if (!appData.gastos?.length) {
        c.innerHTML = '<p style="text-align:center;color:var(--gray-400);padding:10px;">Sin gastos.</p>';
        return;
    }

    c.innerHTML = '';
    appData.gastos.forEach(g => {
        const tipo = g.tipoMovimiento || 'GENERAL';
        const tipoTexto = tipo === 'ADMIN' ? 'Administración' : (tipo === 'LAVADOR' ? `Lavador${g.lavador ? ': ' + g.lavador : ''}` : 'Gasto general');
        const tipoClase = tipo === 'ADMIN' ? 'movimiento-tipo admin' : (tipo === 'LAVADOR' ? 'movimiento-tipo lavador' : 'movimiento-tipo general');
        c.innerHTML += `<div class="list-card" style="padding:10px 14px;">
            <div class="list-card-info">
                <h4 style="font-size:.9rem;">${g.concepto} <span style="font-size:0.7rem;color:var(--gray-400);">· ${g.timestamp || ''}</span></h4>
                <span class="${tipoClase}">${tipoTexto}</span>
            </div>
            <div style="display:flex;gap:10px;align-items:center;">
                <strong style="color:var(--danger);">$${(parseFloat(g.monto) || 0).toFixed(2)}</strong>
                <button class="btn-icon danger" style="width:28px;height:28px;" onclick="deleteGasto('${g.id}')"><i class="fa-solid fa-trash"></i></button>
            </div>
        </div>`;
    });
}

// Modificar pestañas Entradas y Salidas
function switchMovimientoTab(tabType) {
    const btnSalida = document.getElementById('tabBtnSalida');
    const btnEntrada = document.getElementById('tabBtnEntrada');
    const contentSalida = document.getElementById('tabContentSalida');
    const contentEntrada = document.getElementById('tabContentEntrada');

    if (tabType === 'salida') {
        btnSalida.classList.add('active');
        btnEntrada.classList.remove('active');
        contentSalida.classList.remove('hidden');
        contentEntrada.classList.add('hidden');
    } else {
        btnEntrada.classList.add('active');
        btnSalida.classList.remove('active');
        contentEntrada.classList.remove('hidden');
        contentSalida.classList.add('hidden');
    }
}

// Compara fechas del mismo día aunque los datos sincronizados vengan
// de un dispositivo que utilice otro formato regional (dd/mm o mm/dd).
function esFechaDeHoy(fecha) {
    if (!fecha) return false;
    const hoy = new Date();
    const formatosHoy = new Set([
        hoy.toLocaleDateString(),
        hoy.toLocaleDateString('en-US'),
        hoy.toLocaleDateString('es-PA'),
        hoy.toISOString().slice(0, 10)
    ]);
    const valor = String(fecha).trim();
    if (formatosHoy.has(valor)) return true;

    // Fechas numéricas: admite YYYY-MM-DD, DD/MM/YYYY y MM/DD/YYYY.
    const partes = valor.match(/^(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{1,4})$/);
    if (partes) {
        const a = Number(partes[1]), b = Number(partes[2]), c = Number(partes[3]);
        const y = hoy.getFullYear(), m = hoy.getMonth() + 1, d = hoy.getDate();
        if (partes[1].length === 4) return a === y && b === m && c === d;
        return c === y && ((a === d && b === m) || (a === m && b === d));
    }

    const fechaParseada = new Date(valor);
    return !Number.isNaN(fechaParseada.getTime()) &&
        fechaParseada.getFullYear() === hoy.getFullYear() &&
        fechaParseada.getMonth() === hoy.getMonth() &&
        fechaParseada.getDate() === hoy.getDate();
}

function esSalidaAdministracion(g) {
    const tipo = String(g?.tipoMovimiento || 'GENERAL').trim().toUpperCase();
    return tipo === 'ADMIN' || tipo === 'ADMINISTRACION' || tipo === 'ADMINISTRACIÓN';
}

let descuentosTickerTimer = null;

function actualizarTickerDescuentos() {
    const ticker = document.getElementById('statDescuentosTicker');
    if (!ticker) return;

    const hoy = new Date().toLocaleDateString();
    const descuentosClientes = appData.registros
        .filter(r => esFechaDeHoy(r.fecha) && (parseFloat(r.descuento) || 0) > 0)
        .map(r => ({
            nombre: r.clienteNombre || r.clienteName || 'Cliente',
            monto: Math.min(
                Math.max(0, parseFloat(r.monto) || 0),
                Math.max(0, parseFloat(r.descuento) || 0)
            )
        }));

    const salidasAdmin = appData.gastos
        .filter(g => esSalidaAdministracion(g) && (!g.fecha || esFechaDeHoy(g.fecha)))
        .map(g => ({
            nombre: g.concepto || 'Administración',
            monto: Math.max(0, parseFloat(g.monto) || 0)
        }));

    const ajustes = [...descuentosClientes, ...salidasAdmin];

    if (!ajustes.length) {
        ticker.textContent = 'Sin descuentos hoy';
        return;
    }

    const index = Number(ticker.dataset.index || 0) % ajustes.length;
    const item = ajustes[index];
    ticker.dataset.index = String((index + 1) % ajustes.length);
    ticker.classList.remove('fade-in');
    void ticker.offsetWidth;
    ticker.classList.add('fade-in');
    ticker.textContent = `${item.nombre} -$${item.monto.toFixed(2)}`;
}
function iniciarTickerDescuentos() {
    if (descuentosTickerTimer) clearInterval(descuentosTickerTimer);
    actualizarTickerDescuentos();
    descuentosTickerTimer = setInterval(actualizarTickerDescuentos, 3500);
}

/* ==================================================
   SECCIÓN: GESTIÓN DE CLIENTES Y DESCUENTOS FIJOS
   ================================================== */
let clienteModalVehiculos = [];

function openClienteModal(index = '') {
    const title = document.getElementById('clienteModalTitle');
    const idxInput = document.getElementById('editClienteIndex');
    const nombre = document.getElementById('clienteModalNombre');
    const telefono = document.getElementById('clienteModalTelefono');
    const descuento = document.getElementById('clienteModalDescuento');
    const vehiculoInput = document.getElementById('clienteModalVehiculoInput');

    if (index !== '' && appData.clientes[index]) {
        const c = appData.clientes[index];
        if (title) title.textContent = 'Editar Cliente';
        if (idxInput) idxInput.value = index;
        if (nombre) nombre.value = c.name || '';
        if (telefono) telefono.value = c.phone || '';
        if (descuento) descuento.value = (parseFloat(c.descuento) || 0).toFixed(2);
        clienteModalVehiculos = Array.isArray(c.vehiculos) ? [...c.vehiculos] : [];
    } else {
        if (title) title.textContent = 'Nuevo Cliente';
        if (idxInput) idxInput.value = '';
        if (nombre) nombre.value = '';
        if (telefono) telefono.value = '';
        if (descuento) descuento.value = '0.00';
        clienteModalVehiculos = [];
    }
    if (vehiculoInput) vehiculoInput.value = '';
    renderClienteModalVehiculos();
    document.getElementById('clienteModal')?.classList.add('open');
}
function editarCliente(i) {
    if (!appData.clientes[i]) return;
    openClienteModal(i);
}
function closeClienteModal() {
    document.getElementById('clienteModal')?.classList.remove('open');
}
function renderClienteModalVehiculos() {
    const c = document.getElementById('clienteModalVehiculosList');
    if (!c) return;
    clienteModalVehiculos = [...new Set((clienteModalVehiculos || []).map(p => String(p).trim().toUpperCase()).filter(Boolean))];
    if (!clienteModalVehiculos.length) {
        c.innerHTML = '<span style="font-size:.76rem;color:var(--gray-400);">Sin placas asociadas.</span>';
        return;
    }
    c.innerHTML = clienteModalVehiculos.map(p => `
        <span style="display:inline-flex;align-items:center;gap:6px;background:var(--gray-100);border:1px solid var(--gray-200);border-radius:20px;padding:6px 9px;font-size:.78rem;font-weight:800;color:var(--dark);">
            ${escapeHtml(p)}
            <button type="button" onclick="quitarVehiculoClienteModal('${escapeHtml(p)}')" style="border:0;background:none;color:var(--danger);padding:0;cursor:pointer;"><i class="fa-solid fa-xmark"></i></button>
        </span>`).join('');
}
function agregarVehiculoClienteModal() {
    const input = document.getElementById('clienteModalVehiculoInput');
    const placa = input?.value.trim().toUpperCase() || '';
    if (!placa) return;
    if (!clienteModalVehiculos.includes(placa)) clienteModalVehiculos.push(placa);
    if (input) input.value = '';
    renderClienteModalVehiculos();
}
function quitarVehiculoClienteModal(placa) {
    clienteModalVehiculos = clienteModalVehiculos.filter(p => p !== String(placa).trim().toUpperCase());
    renderClienteModalVehiculos();
}
function saveClienteFromModal(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const idx = document.getElementById('editClienteIndex')?.value || '';
    const n = document.getElementById('clienteModalNombre')?.value.trim() || '';
    const t = document.getElementById('clienteModalTelefono')?.value.trim() || '';
    const d = Math.max(0, parseFloat(document.getElementById('clienteModalDescuento')?.value) || 0);
    if (!n) return;

    const existente = idx !== '' ? appData.clientes[parseInt(idx)] : null;
    if (existente?.protegido && n !== 'Cliente General') {
        alert('⚠️ No se modifica Cliente General');
        return;
    }

    const cli = {
        id: existente?.id || ('cli_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8)),
        name: n,
        phone: t,
        descuento: d,
        vehiculos: [...new Set(clienteModalVehiculos)],
        protegido: existente?.protegido || false
    };

    if (idx !== '') appData.clientes[parseInt(idx)] = cli;
    else appData.clientes.push(cli);

    saveData();
    closeClienteModal();
}
function deleteCliente(i) {
    if (appData.clientes[i]?.protegido) { alert('⚠️ Cliente General no se borra'); return; }
    if (!appData.clientes[i]) return;
    if (!confirm(`¿Eliminar al cliente "${appData.clientes[i].name}"?`)) return;
    appData.clientes.splice(i, 1);
    saveData();
}
function renderClientsList() {
    const c = document.getElementById('clientsListContainer');
    if (!c) return;
    const q = (document.getElementById('searchClientInput')?.value || '').toLowerCase().trim();
    const f = appData.clientes.map((x,i)=>({...x,_i:i})).filter(x => !x.protegido && (
        (x.name || '').toLowerCase().includes(q) ||
        (x.phone || '').toLowerCase().includes(q) ||
        (x.vehiculos || []).some(p => p.toLowerCase().includes(q))
    ));
    if (!f.length) { c.innerHTML = `<div class="empty-state"><i class="fa-solid fa-users"></i><p>Sin clientes.</p></div>`; return; }
    c.innerHTML = '';
    f.forEach(x => {
        const acciones = x.protegido
            ? `<span style="font-size:.65rem;color:var(--gray-400);padding:4px 8px;background:var(--gray-100);border-radius:10px;">Sistema</span>`
            : `<button class="btn-icon primary" onclick="editarCliente(${x._i})" title="Editar"><i class="fa-solid fa-pen"></i></button>
               <button class="btn-icon danger" onclick="deleteCliente(${x._i})" title="Eliminar"><i class="fa-solid fa-trash"></i></button>`;
        const vehiculos = Array.isArray(x.vehiculos) ? x.vehiculos.length : 0;
        const descuento = Math.max(0, parseFloat(x.descuento) || 0);
        c.innerHTML += `<div class="list-card">
            <div class="list-card-info">
                <h4><i class="fa-solid fa-user-tag" style="color:var(--primary);"></i> ${escapeHtml(x.name || '')}</h4>
                <p><i class="fa-solid fa-phone"></i> ${escapeHtml(x.phone || 'Sin teléfono')} · <i class="fa-solid fa-car"></i> ${vehiculos} ${vehiculos === 1 ? 'vehículo' : 'vehículos'}</p>
                <p class="cliente-descuento-line"><i class="fa-solid fa-tag"></i> Descuento: $${descuento.toFixed(2)}</p>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">${acciones}</div>
        </div>`;
    });
}
function renderRegistroClientesSuggestions(value = '') {
    const drop = document.getElementById('registroClienteSuggestions');
    if (!drop) return;
    const q = String(value || '').trim().toLowerCase();
    if (!q) {
        drop.classList.add('is-hidden');
        drop.style.display = 'none';
        return;
    }
    const matches = appData.clientes.filter(c => !c.protegido && (
        (c.name || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.vehiculos || []).some(p => p.toLowerCase().includes(q))
    )).slice(0, 8);
    if (!matches.length) {
        drop.innerHTML = '<div class="placa-suggestion-item"><span>Sin clientes con descuento encontrados</span></div>';
        drop.classList.remove('is-hidden');
        drop.style.display = 'block';
        return;
    }
    drop.innerHTML = matches.map(c => `<div class="placa-suggestion-item" onclick="seleccionarClienteRegistro('${escapeHtml(c.id)}')">
        <span><strong>${escapeHtml(c.name)}</strong> · ${c.vehiculos?.length || 0} vehículos</span>
        <strong class="cliente-descuento-line">-$${(parseFloat(c.descuento)||0).toFixed(2)}</strong>
    </div>`).join('');
    drop.classList.remove('is-hidden');
    drop.style.display = 'block';
}
function seleccionarClienteRegistro(id) {
    const cliente = getClienteById(id);
    if (!cliente) return;
    const idInput = document.getElementById('recordClienteId');
    const search = document.getElementById('recordClienteSearch');
    const descuento = document.getElementById('recordDescuento');
    if (idInput) idInput.value = cliente.id;
    if (search) search.value = cliente.name || '';
    if (descuento) descuento.value = (parseFloat(cliente.descuento)||0).toFixed(2);
    const drop = document.getElementById('registroClienteSuggestions');
    if (drop) {
        drop.classList.add('is-hidden');
        drop.style.display = 'none';
    }
    renderRegistroClienteSeleccionado();
}
function renderRegistroClienteSeleccionado() {
    const box = document.getElementById('registroClienteSeleccionado');
    const chips = document.getElementById('registroClienteVehiculos');
    const id = document.getElementById('recordClienteId')?.value || '';
    const cliente = getClienteById(id);
    if (!cliente) {
        if (box) { box.classList.add('is-hidden'); box.innerHTML = ''; }
        if (chips) { chips.classList.add('is-hidden'); chips.innerHTML = ''; }
        return;
    }
    const d = Math.max(0, parseFloat(cliente.descuento) || 0);
    if (box) {
        box.classList.remove('is-hidden');
        box.innerHTML = `<div><strong>${escapeHtml(cliente.name)}</strong><span>${cliente.phone ? escapeHtml(cliente.phone) : 'Sin teléfono'}</span></div><strong class="cliente-descuento-badge">-$${d.toFixed(2)}</strong><button type="button" onclick="limpiarClienteRegistro()" title="Quitar cliente"><i class="fa-solid fa-xmark"></i></button>`;
    }
    const placas = Array.isArray(cliente.vehiculos) ? cliente.vehiculos : [];
    if (chips) {
        chips.classList.remove('is-hidden');
        chips.innerHTML = placas.length
            ? `<span class="cliente-vehiculos-label">Vehículos:</span>` + placas.map(p => `<button type="button" class="cliente-vehiculo-chip" onclick="seleccionarVehiculoClienteRegistro('${escapeHtml(p)}')">${escapeHtml(p)}</button>`).join('')
            : '<span style="font-size:.75rem;color:var(--gray-400);">Este cliente no tiene placas asociadas.</span>';
    }
}
function seleccionarVehiculoClienteRegistro(placa) {
    const id = document.getElementById('recordClienteId')?.value || '';
    const cliente = getClienteById(id);
    const p = String(placa || '').trim().toUpperCase();
    if (!cliente || !cliente.vehiculos?.includes(p)) return;
    document.getElementById('recordPlaca').value = p;
    if (appData.vehiculosRegistry[p]) {
        selectVehiculoFromSuggestion(p);
    } else {
        document.getElementById('placaStatusBadge').textContent = 'Vehículo Nuevo';
        document.getElementById('placaStatusBadge').classList.remove('registered');
        document.getElementById('recordPropietario').value = cliente.name || 'Cliente General';
        document.getElementById('recordTelefono').value = cliente.phone || '';
    }
    document.getElementById('recordPropietario').value = cliente.name || 'Cliente General';
    document.getElementById('recordTelefono').value = cliente.phone || '';
    const descuento = document.getElementById('recordDescuento');
    if (descuento) descuento.value = (parseFloat(cliente.descuento)||0).toFixed(2);
}
function limpiarClienteRegistro() {
    const id = document.getElementById('recordClienteId');
    const search = document.getElementById('recordClienteSearch');
    const descuento = document.getElementById('recordDescuento');
    if (id) id.value = '';
    if (search) search.value = '';
    if (descuento) descuento.value = '0';
    renderRegistroClienteSeleccionado();
}

/* ==================================================
   SECCIÓN: GESTIÓN DE LAVADORES
   ================================================== */
function addLavador(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (appData.cajaCerrada) { alert('⚠️ Caja cerrada'); return; }
    const n = document.getElementById('newLavadorName')?.value.trim();
    if (n && !appData.lavadores.includes(n)) { 
        appData.lavadores.push(n); 
        document.getElementById('newLavadorName').value = ''; 
        saveData(); 
    }
}
function deleteLavador(n) {
    if (appData.cajaCerrada) { alert('⚠️ Caja cerrada'); return; }
    showAppConfirm(`¿Estás seguro de eliminar al lavador "${n}"?`, () => {
        appData.lavadores = appData.lavadores.filter(l => l !== n); 
        saveData();
    });
}
function renderLavadoresList() {
    const c = document.getElementById('lavadoresListContainer'); 
    if (!c) return;

    if (!appData.lavadores || appData.lavadores.length === 0) { 
        c.innerHTML = `<div class="empty-state"><i class="fa-solid fa-user-slash"></i><p>No hay lavadores registrados.</p></div>`; 
        return; 
    }

    c.innerHTML = '';
    const g = calculateGlobalTotals();

    appData.lavadores.forEach(l => {
        const cnt = g.autosPorLavador[l] || 0;
        const ganado = g.ganadoPorLavador[l] || 0;
        const propina = g.propinasPorLavador[l] || 0;
        const totalConPropina = g.totalLavadorConPropina[l] || 0;

        const propinaStr = propina > 0 ? ` + $${propina.toFixed(2)} propina = $${totalConPropina.toFixed(2)}` : '';

        c.innerHTML += `
            <div class="list-card">
                <div class="list-card-info">
                    <h4><i class="fa-solid fa-user-gear" style="color: var(--primary);"></i> ${l}</h4>
                    <p style="font-size:0.75rem;color:var(--gray-400);">${cnt} ${cnt === 1 ? 'auto atendido' : 'autos atendidos'} · Ganancia: $${ganado.toFixed(2)}${propinaStr}</p>
                </div>
                <button class="btn-icon danger" onclick="deleteLavador('${l}')" title="Eliminar lavador">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>`;
    });
}

/* ==================================================
   SECCIÓN: INVENTARIO
   ================================================== */
function addInventarioItem(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const n = document.getElementById('invItemName')?.value.trim();
    const s = parseInt(document.getElementById('invItemStock')?.value)||0;
    if (n) { appData.inventario.push({ id:'inv_'+Date.now(), name:n, stock:s }); document.getElementById('invItemName').value=''; document.getElementById('invItemStock').value=''; saveData(); }
}
function updateStock(id, d) { const it = appData.inventario.find(i=>i.id===id); if (it) { it.stock = Math.max(0, it.stock+d); saveData(); } }
function deleteInventarioItem(id) { appData.inventario = appData.inventario.filter(i=>i.id!==id); saveData(); }
function renderInventarioList() {
    const c = document.getElementById('inventarioListContainer'); if (!c) return;
    if (!appData.inventario?.length) { c.innerHTML = `<div class="empty-state"><i class="fa-solid fa-box-open"></i><p>Sin insumos.</p></div>`; return; }
    c.innerHTML = '';
    appData.inventario.forEach(i => {
        c.innerHTML += `<div class="list-card"><div class="list-card-info"><h4>${i.name}</h4><p>Stock: <strong>${i.stock}</strong></p></div><div style="display:flex;gap:6px;align-items:center;"><button class="btn-icon" onclick="updateStock('${i.id}',-1)">-</button><span style="width:25px;text-align:center;font-weight:800;">${i.stock}</span><button class="btn-icon primary" onclick="updateStock('${i.id}',1)">+</button><button class="btn-icon danger" onclick="deleteInventarioItem('${i.id}')"><i class="fa-solid fa-trash"></i></button></div></div>`;
    });
}

/* ==================================================
   SECCIÓN: MODAL DE CAJA BASE
   ================================================== */
function openCajaModal() {
    if (appData.cajaCerrada) { alert('⚠️ Caja cerrada'); return; }

    const input = document.getElementById('inputCajaBaseModal');
    input.value = '';
    input.placeholder = '0.00';

    document.getElementById('cajaModal').classList.add('open');
}
function closeCajaModal() { document.getElementById('cajaModal').classList.remove('open'); }
function saveCajaBase(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const v = parseFloat(document.getElementById('inputCajaBaseModal').value);
    if (!isNaN(v) && v >= 0) { appData.cajaBase = v; saveData(); closeCajaModal(); }
}

/* ==================================================
   SECCIÓN: REPORTE DIARIO
   ================================================== */
function generateReportText() {
    const fh = new Date().toLocaleDateString();
    const hr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const g = calculateGlobalTotals();
    let ef = 0, yp = 0, cob = 0, pen = 0, descuentosReporte = 0;

    appData.registros.forEach(r => {
        descuentosReporte += Math.min(
            Math.max(0, parseFloat(r.monto) || 0),
            Math.max(0, parseFloat(r.descuento) || 0)
        );
        const m = getMontoCobro(r);
        if (r.estadoPago === 'PAGADO') { 
            cob += m; 
            if (r.formaPago === 'Efectivo') ef += m; 
            else yp += m; 
        } else {
            pen += m;
        }
    });

    const ie = appData.ingresosExtras.reduce((s, i) => s + (parseFloat(i.monto) || 0), 0);
    const ga = appData.gastos.reduce((s, x) => s + (parseFloat(x.monto) || 0), 0);
    const pl = Object.values(g.yaPagado).reduce((s, v) => s + v, 0);
    const caja = appData.cajaBase + ef + ie - ga - pl;

    let det = '';
    appData.lavadores.forEach(l => {
        const cant = g.autosPorLavador[l] || 0;
        const gano = (g.ganadoPorLavador[l] || 0).toFixed(2);
        const prop = (g.propinasPorLavador[l] || 0).toFixed(2);
        const tot = (g.totalLavadorConPropina[l] || 0).toFixed(2);
        const pag = (g.yaPagado[l] || 0).toFixed(2);
        const debe = (g.pendiente[l] || 0).toFixed(2);
        det += `• ${l}: ${cant} auto${cant === 1 ? '' : 's'} | Base: $${gano} + Propina: $${prop} = Total: $${tot}\n  Pagado: $${pag} | Saldo: $${debe}\n`;
    });

    const r = 
`🚗 CAR WASH ADMIN PRO
📅 Fecha: ${fh} (${hr})
──────────────────────────────
📊 RESUMEN OPERATIVO
• Autos Atendidos: ${appData.registros.length}
• Total Cobrado:   $${cob.toFixed(2)}
  ├ Efectivo:      $${ef.toFixed(2)}
  └ Yappy:         $${yp.toFixed(2)}
• Por Cobrar:      $${pen.toFixed(2)}
• Descuentos:      $${descuentosReporte.toFixed(2)}
• Ingresos Extra:  $${ie.toFixed(2)}
• Gastos:          $${ga.toFixed(2)}

💰 REPARTO DE INGRESOS
• Ganancia Lavadores: $${g.totalLavadoresGanado.toFixed(2)}
• Total Propinas:     $${g.totalPropinas.toFixed(2)}
• Total Lavadores:    $${g.totalLavadoresConPropinaSum.toFixed(2)}
• Administración:     $${Math.max(0, g.totalAdminBruto - descuentosReporte).toFixed(2)}

👷 DETALLE POR LAVADOR
${det || '  (Sin lavadores activos)\n'}• Total Pagado:       $${pl.toFixed(2)}

💵 BALANCE Y ARQUEO
• Caja Base:          $${appData.cajaBase.toFixed(2)}
──────────────────────────────
✅ EFECTIVO EN CAJA: $${caja.toFixed(2)}
──────────────────────────────`;

    const reportElem = document.getElementById('reportTextContent');
    if (reportElem) reportElem.textContent = r;
    return r;
}
function copyReportToClipboard() { 
    navigator.clipboard.writeText(generateReportText()).then(() => alert('📋 Reporte copiado al portapapeles.')); 
}
function verOCopiarReporteCierre() {
    switchView('reporte');
}

/* ==================================================
   SECCIÓN: REINICIO DE DATOS
   ================================================== */
function confirmResetData() {
    showAppConfirm("¿Deseas reiniciar el día y limpiar el acumulado?", () => {
        appData.registros = [];
        appData.pagosLavadores = [];
        appData.gastos = [];
        appData.ingresosExtras = [];
        appData.cajaBase = 0;
        appData.cajaCerrada = false;
        saveData();
        location.reload();
    });
}

/* ==================================================
   SUPABASE: INICIO DE SESIÓN
   ================================================== */
const SUPABASE_URL = 'https://pwjrtooufcuoiiefvqlx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB3anJ0b291ZmN1b2lpZWZ2cWx4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyODk2NzMsImV4cCI6MjEwNjg2NTY3M30.FFz5swyLXX7O5INEH_0gJTIAUHjgL6rWwDzhXjasOs0';

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


async function comprobarSesionSupabase() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error('Error al comprobar sesión Supabase:', error);
        mostrarLoginError('No se pudo comprobar la sesión.');
        return null;
    }

    if (data.session?.user) {
        console.log('Usuario Supabase conectado:', data.session.user.id);
        ocultarLogin();
        return data.session.user;
    }

    console.log('No hay sesión Supabase iniciada.');
    mostrarLogin();
    return null;
}
function mostrarLogin() {
    document.getElementById('authLoginOverlay')?.classList.remove('is-hidden');
}
function ocultarLogin() {
    document.getElementById('authLoginOverlay')?.classList.add('is-hidden');
}
async function mostrarDatosCuenta() {
    const estado = document.getElementById('cuentaEstado');
    const email = document.getElementById('cuentaEmail');
    const badge = document.getElementById('cuentaBadge');

    if (!estado || !email) return;

    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data?.user) {
        estado.textContent = 'No hay una cuenta conectada';
        email.textContent = '—';

        if (badge) {
            badge.textContent = 'Sin sesión';
            badge.style.background = '#fee2e2';
            badge.style.color = '#991b1b';
        }

        return;
    }

    estado.textContent = 'Cuenta conectada';
    email.textContent = data.user.email || 'Correo no disponible';

    if (badge) {
        badge.textContent = 'Conectada';
        badge.style.background = '#dcfce7';
        badge.style.color = '#166534';
    }
}
async function cerrarSesionCuenta() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error('Error al cerrar sesión:', error);
        alert('No se pudo cerrar la sesión.');
        return;
    }

    console.log('Sesión cerrada correctamente.');
}
function mostrarLoginError(mensaje) {
    const el = document.getElementById('authLoginError');
    if (!el) return;
    el.textContent = mensaje;
    el.classList.add('show');
}
function limpiarLoginError() {
    const el = document.getElementById('authLoginError');
    if (!el) return;
    el.textContent = '';
    el.classList.remove('show');
}

// Crea una cuenta nueva desde la propia aplicación.
async function crearUsuario(e) {
    if (e) e.preventDefault();

    const email = document.getElementById('authLoginEmail')?.value.trim();
    const password = document.getElementById('authLoginPassword')?.value;
    const btn = document.getElementById('authLoginSubmit');
    const loading = document.getElementById('authLoginLoading');

    limpiarLoginError();

    if (!email || !password) {
        mostrarLoginError('Ingresa un correo y una contraseña.');
        return;
    }

    if (password.length < 6) {
        mostrarLoginError('La contraseña debe tener al menos 6 caracteres.');
        return;
    }

    if (btn) btn.disabled = true;
    if (loading) { loading.textContent = 'Creando usuario...'; loading.classList.add('show'); }

    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password
    });

    if (error) {
        console.error('Error al crear usuario:', error);
        mostrarLoginError(error.message || 'No se pudo crear el usuario.');
        if (btn) btn.disabled = false;
        if (loading) { loading.textContent = 'Verificando acceso...'; loading.classList.remove('show'); }
        return;
    }

    if (data.session?.user) {
        ocultarLogin();
    } else {
        mostrarLoginError('Usuario creado. Revisa tu correo para confirmar la cuenta y luego inicia sesión.');
        document.getElementById('authLoginPassword').value = '';
    }

    if (btn) btn.disabled = false;
    if (loading) { loading.textContent = 'Verificando acceso...'; loading.classList.remove('show'); }
}
function mostrarRegistroCuenta() {
    const form = document.getElementById('authLoginForm');
    const btn = document.getElementById('authLoginSubmit');
    const link = document.getElementById('authRegisterToggle');
    const note = document.getElementById('authRegisterNote');
    const title = document.querySelector('.auth-login-brand p');

    limpiarLoginError();
    if (!form || !btn || !link) return;

    form.setAttribute('onsubmit', 'crearUsuario(event)');
    btn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Crear usuario';
    link.textContent = 'Ya tengo una cuenta · Iniciar sesión';
    link.setAttribute('onclick', 'volverAInicioSesion()');
    note?.classList.add('show');
    if (title) title.textContent = 'Crea tu cuenta para comenzar';
}
function volverAInicioSesion() {
    const form = document.getElementById('authLoginForm');
    const btn = document.getElementById('authLoginSubmit');
    const link = document.getElementById('authRegisterToggle');
    const note = document.getElementById('authRegisterNote');
    const title = document.querySelector('.auth-login-brand p');

    limpiarLoginError();
    if (!form || !btn || !link) return;

    form.setAttribute('onsubmit', 'iniciarSesion(event)');
    btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Iniciar sesión';
    link.textContent = 'Crear usuario';
    link.setAttribute('onclick', 'mostrarRegistroCuenta()');
    note?.classList.remove('show');
    if (title) title.textContent = 'Inicia sesión para continuar';
}
async function iniciarSesion(e) {
    if (e) e.preventDefault();

    const email = document.getElementById('authLoginEmail')?.value.trim();
    const password = document.getElementById('authLoginPassword')?.value;
    const btn = document.getElementById('authLoginSubmit');
    const loading = document.getElementById('authLoginLoading');

    limpiarLoginError();

    if (!email || !password) {
        mostrarLoginError('Ingresa tu correo y contraseña.');
        return;
    }

    if (btn) btn.disabled = true;
    loading?.classList.add('show');

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        console.error('Error al iniciar sesión:', error);
        mostrarLoginError('Correo o contraseña incorrectos.');
        if (btn) btn.disabled = false;
        loading?.classList.remove('show');
        return;
    }

    console.log('Inicio de sesión correcto:', data.user?.id);
    loading?.classList.remove('show');
    ocultarLogin();

    if (btn) btn.disabled = false;
}

supabaseClient.auth.onAuthStateChange((event, session) => {
    if (session?.user) {
        ocultarLogin();
        mostrarDatosCuenta();
    } else {
        mostrarLogin();
    }
});

/* ==================================================
   SECCIÓN: INICIALIZACIÓN
   ================================================== */
const PROFILE_IMG_KEY = 'car_wash_admin_logo';
function loadBusinessLogo() {
    const pi = document.getElementById('profile-image');
    const s = localStorage.getItem(PROFILE_IMG_KEY);
    if (s && pi) pi.src = s;
}
document.addEventListener('DOMContentLoaded', async () => {
    const fi = document.getElementById('file-input'), pi = document.getElementById('profile-image');
    if (fi) fi.addEventListener('change', e => {
        const f = e.target.files[0]; if (!f?.type.startsWith('image/')) return;
        const rd = new FileReader();
        rd.onload = ev => { const d = ev.target.result; if(pi) pi.src=d; localStorage.setItem(PROFILE_IMG_KEY,d); };
        rd.readAsDataURL(f);
    });

    const btnReporteCierre = document.getElementById('btn-generar-reporte');
    if (btnReporteCierre) {
        btnReporteCierre.addEventListener('click', verOCopiarReporteCierre);
    }

    loadBusinessLogo();
    actualizarDisplayCajaBase();
    updateUI();
    iniciarTickerDescuentos();

    const b = document.getElementById('btnModificarCaja');
    if (b) b.addEventListener('click', openCajaModal);

    // Comprobar acceso al iniciar la aplicación.
    await comprobarSesionSupabase();
});

/* ==================================================
   PWA: INSTALACIÓN EN ANDROID
   No modifica la lógica del negocio.
   ================================================== */
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    console.log('✅ PWA instalable: beforeinstallprompt disponible.');

    if (!document.getElementById('pwaInstallButton')) {
        const btn = document.createElement('button');
        btn.id = 'pwaInstallButton';
        btn.type = 'button';
        btn.textContent = 'Instalar CarWash Admin';
        btn.style.cssText = 'position:fixed;left:50%;bottom:82px;transform:translateX(-50%);z-index:100000;border:0;border-radius:999px;padding:12px 18px;background:#0284c7;color:#fff;font-weight:800;box-shadow:0 6px 20px rgba(0,0,0,.22);font-size:14px;';
        btn.addEventListener('click', async () => {
            if (!deferredInstallPrompt) return;
            deferredInstallPrompt.prompt();
            const result = await deferredInstallPrompt.userChoice;
            console.log('Resultado instalación PWA:', result?.outcome);
            deferredInstallPrompt = null;
            btn.remove();
        });
        document.body.appendChild(btn);
    }
});
window.addEventListener('appinstalled', () => {
    console.log('✅ CarWash Admin PRO fue instalada como PWA.');
    deferredInstallPrompt = null;
    document.getElementById('pwaInstallButton')?.remove();
});

/* ==================================================
   LÓGICA DE PAGO FRACCIONADO / MIXTO
   ================================================== */

// 1. Muestra u oculta la sección de inputs mixtos dentro del modal de pago
function toggleSeccionMixto() {
    const seccion = document.getElementById('seccionPagoMixto');
    if (!seccion) return;

    // Alternar visibilidad de forma limpia
    if (seccion.style.display === 'none' || seccion.style.display === '') {
        seccion.style.display = 'block';
    } else {
        seccion.style.display = 'none';
    }
}

// 2. Procesa y guarda el pago cuando se divide en efectivo y Yappy
function confirmarPagoMixto() {
    if (!paymentModalRecordId) return;

    const r = appData.registros.find(x => x.id === paymentModalRecordId);
    if (!r) {
        closePaymentModal();
        return;
    }

    const inputEfectivo = document.getElementById('modalInputMixtoEfectivo');
    const inputYappy = document.getElementById('modalInputMixtoYappy');
    const propinaInput = document.getElementById('modalInputPropina');

    const montoEfectivo = Math.max(0, parseFloat(inputEfectivo?.value) || 0);
    const montoYappy = Math.max(0, parseFloat(inputYappy?.value) || 0);
    const propina = Math.max(0, parseFloat(propinaInput?.value) || 0);

    if (montoEfectivo <= 0 && montoYappy <= 0) {
        alert('Por favor ingresa al menos un monto válido en efectivo o Yape.');
        return;
    }

    // Guardamos los datos del pago mixto en el registro
    r.estadoPago = 'PAGADO';
    r.formaPago = 'Mixto';
    r.montoEfectivoMixto = montoEfectivo;
    r.montoYappyMixto = montoYappy;
    r.propina = propina;

    // ⏰ AQUÍ CAPTURAMOS LA HORA EXACTA DEL COBRÓ MIXTO (Igual que en los pagos puros de Yape)
    const fechaCobro = new Date();
    r.horaCobro = fechaCobro.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    r.horaCobroAt = fechaCobro.getTime();

    closePaymentModal();

    // Limpiar y ocultar la sección mixta para la próxima vez
    const seccion = document.getElementById('seccionPagoMixto');
    if (seccion) seccion.style.display = 'none';
    if (inputEfectivo) inputEfectivo.value = '';
    if (inputYappy) inputYappy.value = '';

    saveData(); // Guarda y actualiza toda la interfaz
}

/* ==================================================
   MODAL DE DESCUENTOS DEL DÍA
   Muestra el detalle sin alterar cálculos ni movimientos.
   ================================================== */
function abrirModalDescuentos() {
    const hoy = new Date().toLocaleDateString();
    const modalId = 'modalDetalleDescuentos';
    let modal = document.getElementById(modalId);

    const descuentosClientes = (appData.registros || [])
        .filter(r => esFechaDeHoy(r.fecha) && (parseFloat(r.descuento) || 0) > 0)
        .map(r => ({
            categoria: 'Descuento de lavado',
            icono: 'fa-car-side',
            nombre: r.clienteNombre || r.clienteName || 'Cliente',
            monto: Math.min(Math.max(0, parseFloat(r.monto) || 0), Math.max(0, parseFloat(r.descuento) || 0)),
            placa: r.placa || r.auto || '',
            lavador: r.lavador || '',
            detalle: [r.tipoVehiculo || r.vehiculoTipo || '', r.servicio || r.tipoLavado || 'Lavado'].filter(Boolean).join(' · '),
            hora: r.horaCobro || r.hora || r.horaIngreso || ''
        }));

    const gastosHoy = (appData.gastos || [])
        .filter(g => !g.fecha || esFechaDeHoy(g.fecha));

    const salidasAdmin = gastosHoy
        .filter(g => (g.tipoMovimiento || 'GENERAL') === 'ADMIN')
        .map(g => ({
            categoria: 'Salida de administración',
            icono: 'fa-receipt',
            nombre: g.concepto || 'Gasto de administración',
            monto: Math.max(0, parseFloat(g.monto) || 0),
            placa: '',
            lavador: '',
            detalle: 'Salida registrada',
            hora: g.timestamp || ''
        }));

    const prestamosLavadores = gastosHoy
        .filter(g => g.tipoMovimiento === 'LAVADOR')
        .map(g => ({
            categoria: 'Préstamo / adelanto a lavador',
            icono: 'fa-hand-holding-dollar',
            nombre: g.lavador || 'Lavador',
            monto: Math.max(0, parseFloat(g.monto) || 0),
            placa: '',
            lavador: '',
            detalle: g.concepto || 'Dinero entregado al lavador',
            hora: g.timestamp || ''
        }));

    const ajustesBanner = [...descuentosClientes, ...salidasAdmin];
    const totalBanner = ajustesBanner.reduce((s, item) => s + item.monto, 0);
    const totalPrestamos = prestamosLavadores.reduce((s, item) => s + item.monto, 0);
    const formatoDinero = n => '$' + (Number(n) || 0).toFixed(2);

    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'discount-detail-overlay is-hidden';
        modal.innerHTML = `
            <section class="discount-detail-modal" role="dialog" aria-modal="true" aria-labelledby="discountDetailTitle">
                <header class="discount-detail-header">
                    <div class="discount-detail-heading">
                        <span class="discount-detail-icon"><i class="fa-solid fa-tags"></i></span>
                        <div>
                            <h2 id="discountDetailTitle">Descuentos de hoy</h2>
                            <p id="discountDetailDate"></p>
                        </div>
                    </div>
                    <button type="button" class="discount-detail-close" aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button>
                </header>
                <div class="discount-detail-summary">
                    <div><span>Total de descuentos y salidas</span><strong id="discountDetailTotal">$0.00</strong></div>
                    <small id="discountDetailCount">0 movimientos registrados</small>
                </div>
                <div class="discount-detail-list" id="discountDetailList"></div>
                <div class="discount-detail-loans" id="discountDetailLoans"></div>
                <footer class="discount-detail-footer"><button type="button" class="discount-detail-done">Listo</button></footer>
            </section>`;
        document.body.appendChild(modal);

        const cerrar = () => {
            modal.classList.remove('open');
            modal.classList.add('discount-detail-closing');
            setTimeout(() => {
                modal.classList.remove('discount-detail-closing');
                modal.classList.add('is-hidden');
            }, 220);
        };
        modal.querySelector('.discount-detail-close').addEventListener('click', cerrar);
        modal.querySelector('.discount-detail-done').addEventListener('click', cerrar);
        modal.addEventListener('click', ev => { if (ev.target === modal) cerrar(); });
    }

    const lista = modal.querySelector('#discountDetailList');
    const listaPrestamos = modal.querySelector('#discountDetailLoans');
    modal.querySelector('#discountDetailDate').textContent = hoy;
    modal.querySelector('#discountDetailTotal').textContent = formatoDinero(totalBanner);
    modal.querySelector('#discountDetailCount').textContent =
        `${ajustesBanner.length} movimiento${ajustesBanner.length === 1 ? '' : 's'} incluido${ajustesBanner.length === 1 ? '' : 's'} en el banner`;

    const renderItem = item => `
        <article class="discount-detail-item">
            <span class="discount-detail-item-icon"><i class="fa-solid ${item.icono}"></i></span>
            <div class="discount-detail-item-main">
                <strong>${escapeHtml(item.nombre)}</strong>
                <span class="discount-detail-category">${escapeHtml(item.categoria)}</span>
                ${item.placa ? `<span class="discount-detail-meta"><i class="fa-solid fa-car"></i> ${escapeHtml(item.placa)}</span>` : ''}
                ${item.detalle ? `<span class="discount-detail-meta">${escapeHtml(item.detalle)}</span>` : ''}
                ${item.lavador ? `<span class="discount-detail-meta"><i class="fa-solid fa-user-gear"></i> Lavador: ${escapeHtml(item.lavador)}</span>` : ''}
                ${item.hora ? `<span class="discount-detail-time"><i class="fa-regular fa-clock"></i> ${escapeHtml(item.hora)}</span>` : ''}
            </div>
            <strong class="discount-detail-amount">−${formatoDinero(item.monto)}</strong>
        </article>`;

    lista.innerHTML = ajustesBanner.length
        ? ajustesBanner.map(renderItem).join('')
        : `<div class="discount-detail-empty"><i class="fa-solid fa-receipt"></i><strong>No hay descuentos registrados</strong><span>Los descuentos de clientes y las salidas de administración aparecerán aquí.</span></div>`;

    listaPrestamos.innerHTML = prestamosLavadores.length
        ? `<div class="discount-detail-section-title"><i class="fa-solid fa-hand-holding-dollar"></i> Préstamos y adelantos a lavadores <strong>${formatoDinero(totalPrestamos)}</strong></div>${prestamosLavadores.map(renderItem).join('')}`
        : '';

    modal.classList.remove('is-hidden', 'discount-detail-closing');
    void modal.offsetWidth;
    modal.classList.add('open');
}
function inicializarClickBannerDescuentos() {
    document.addEventListener('click', ev => {
        const banner = ev.target.closest('.discount-banner');
        if (!banner) return;
        ev.preventDefault();
        abrirModalDescuentos();
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarClickBannerDescuentos, { once: true });
} else {
    inicializarClickBannerDescuentos();
}