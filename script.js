// ==============================================================================
// 1. CONFIGURACIÓN DEL CANVAS Y CENTRO DE PANTALLA
// ==============================================================================
const canvas = document.getElementById('lienzo3D');
const ctx = canvas.getContext('2d');
const CENTRO_X = canvas.width / 2;
const CENTRO_Y = canvas.height / 2;

// ==============================================================================
// 2. TEMAS 3.1 & 3.2: GEOMETRÍA TRIDIMENSIONAL (PRIMITIVAS CENTRADAS EN 0,0,0)
// ==============================================================================
const primitivas3D = {
    cubo: {
        vertices: [
            {x: -80, y: -80, z: -80}, // V0: Inferior Trasero Izq
            {x:  80, y: -80, z: -80}, // V1: Inferior Trasero Der
            {x:  80, y:  80, z: -80}, // V2: Superior Trasero Der
            {x: -80, y:  80, z: -80}, // V3: Superior Trasero Izq
            {x: -80, y: -80, z:  80}, // V4: Inferior Frontal Izq
            {x:  80, y: -80, z:  80}, // V5: Inferior Frontal Der
            {x:  80, y:  80, z:  80}, // V6: Superior Frontal Der
            {x: -80, y:  80, z:  80}  // V7: Superior Frontal Izq
        ],
        aristas: [
            [0, 1], [1, 2], [2, 3], [3, 0],
            [4, 5], [5, 6], [6, 7], [7, 4],
            [0, 4], [1, 5], [2, 6], [3, 7]
        ]
    },
    // Opción A: Pirámide de base cuadrada (5 vértices y 8 aristas)
    piramide: {
        vertices: [
            {x: -85, y: -70, z: -85}, // V0: Base Trasera Izq
            {x:  85, y: -70, z: -85}, // V1: Base Trasera Der
            {x:  85, y: -70, z:  85}, // V2: Base Frontal Der
            {x: -85, y: -70, z:  85}, // V3: Base Frontal Izq
            {x:   0, y:  95, z:   0}  // V4: Ápice Superior
        ],
        aristas: [
            // Base cuadrada (4 aristas)
            [0, 1], [1, 2], [2, 3], [3, 0],
            // Caras laterales hacia el ápice (4 aristas)
            [0, 4], [1, 4], [2, 4], [3, 4]
        ]
    },
    // Opción B: Prisma triangular (6 vértices y 9 aristas)
    prisma: {
        vertices: [
            {x:   0, y:  80, z: -80}, // V0: Superior Trasero
            {x: -80, y: -70, z: -80}, // V1: Inferior Izq Trasero
            {x:  80, y: -70, z: -80}, // V2: Inferior Der Trasero
            {x:   0, y:  80, z:  80}, // V3: Superior Frontal
            {x: -80, y: -70, z:  80}, // V4: Inferior Izq Frontal
            {x:  80, y: -70, z:  80}  // V5: Inferior Der Frontal
        ],
        aristas: [
            // Triángulo trasero (3 aristas)
            [0, 1], [1, 2], [2, 0],
            // Triángulo frontal (3 aristas)
            [3, 4], [4, 5], [5, 3],
            // Aristas longitudinales (3 aristas)
            [0, 3], [1, 4], [2, 5]
        ]
    },
    // Opción C: Octaedro (6 vértices y 12 aristas)
    octaedro: {
        vertices: [
            {x:   0, y:  105, z:    0}, // V0: Ápice Superior
            {x:   0, y: -105, z:    0}, // V1: Ápice Inferior
            {x: -95, y:    0, z:    0}, // V2: Izquierda
            {x:  95, y:    0, z:    0}, // V3: Derecha
            {x:   0, y:    0, z:  -95}, // V4: Atrás
            {x:   0, y:    0, z:   95}  // V5: Adelante
        ],
        aristas: [
            // Pirámide superior (4 aristas)
            [0, 2], [0, 3], [0, 4], [0, 5],
            // Pirámide inferior (4 aristas)
            [1, 2], [1, 3], [1, 4], [1, 5],
            // Ecuador central (4 aristas)
            [2, 4], [4, 3], [3, 5], [5, 2]
        ]
    }
};

let autoRotando = false;
let idAnimacion = null;

// ==============================================================================
// 3. TEMA 3.3: PIPELINE DE TRANSFORMACIONES TRIDIMENSIONALES
// ==============================================================================
function transformarVertice3D(v, params) {
    let { tx, ty, tz, sx, sy, sz, rx, ry, rz, shxy, shxz } = params;

    // Convertir ángulos a radianes
    let radX = rx * Math.PI / 180;
    let radY = ry * Math.PI / 180;
    let radZ = rz * Math.PI / 180;

    // --- 3.3.2 ESCALAMIENTO (S) ---
    let x1 = v.x * sx;
    let y1 = v.y * sy;
    let z1 = v.z * sz;

    // --- 3.3.4 SESGADO / SHEAR (Sh) ---
    let x2 = x1 + (shxy * y1) + (shxz * z1);
    let y2 = y1;
    let z2 = z1;

    // --- 3.3.3 ROTACIÓN EN EJE X (Pitch) ---
    let x3 = x2;
    let y3 = y2 * Math.cos(radX) - z2 * Math.sin(radX);
    let z3 = y2 * Math.sin(radX) + z2 * Math.cos(radX);

    // --- 3.3.3 ROTACIÓN EN EJE Y (Yaw) ---
    let x4 = x3 * Math.cos(radY) + z3 * Math.sin(radY);
    let y4 = y3;
    let z4 = -x3 * Math.sin(radY) + z3 * Math.cos(radY);

    // --- 3.3.3 ROTACIÓN EN EJE Z (Roll) ---
    let x5 = x4 * Math.cos(radZ) - y4 * Math.sin(radZ);
    let y5 = x4 * Math.sin(radZ) + y4 * Math.cos(radZ);
    let z5 = z4;

    // --- 3.3.1 TRASLACIÓN (T) ---
    let xFinal = x5 + tx;
    let yFinal = y5 + ty;
    let zFinal = z5 + tz;

    return { x: xFinal, y: yFinal, z: zFinal };
}

// ==============================================================================
// 4. TEMA 3.1: PROYECCIÓN PERSPECTIVA (3D A PANTALLA 2D)
// ==============================================================================
function proyectar3Da2D(v3d) {
    const distanciaCamara = 500;
    
    let zAjustado = v3d.z + distanciaCamara;
    if (zAjustado < 1) zAjustado = 1;

    // Factor de escala por perspectiva (división entre Z)
    let factorProyeccion = distanciaCamara / zAjustado;

    // Mapeo a píxeles en el lienzo
    let x2d = CENTRO_X + (v3d.x * factorProyeccion);
    let y2d = CENTRO_Y - (v3d.y * factorProyeccion); // Inversión en eje Y

    return { x: x2d, y: y2d, factor: factorProyeccion };
}

// ==============================================================================
// 5. BUCLE DE RENDERIZADO EN TIEMPO REAL
// ==============================================================================
function renderizar() {
    // 1. Obtener primitiva seleccionada y parámetros del panel
    const tipoFigura = document.getElementById('selectorFigura').value;
    const figuraActual = primitivas3D[tipoFigura];

    const params = {
        tx: parseFloat(document.getElementById('tx').value),
        ty: parseFloat(document.getElementById('ty').value),
        tz: parseFloat(document.getElementById('tz').value),
        sx: parseFloat(document.getElementById('sx').value),
        sy: parseFloat(document.getElementById('sy').value),
        sz: parseFloat(document.getElementById('sz').value),
        rx: parseFloat(document.getElementById('rx').value),
        ry: parseFloat(document.getElementById('ry').value),
        rz: parseFloat(document.getElementById('rz').value),
        shxy: parseFloat(document.getElementById('shxy').value),
        shxz: parseFloat(document.getElementById('shxz').value)
    };

    // 2. Actualizar indicadores numéricos
    document.getElementById('valTx').innerText = params.tx;
    document.getElementById('valTy').innerText = params.ty;
    document.getElementById('valTz').innerText = params.tz;
    document.getElementById('valSx').innerText = params.sx.toFixed(1);
    document.getElementById('valSy').innerText = params.sy.toFixed(1);
    document.getElementById('valSz').innerText = params.sz.toFixed(1);
    document.getElementById('valRx').innerText = params.rx + '°';
    document.getElementById('valRy').innerText = params.ry + '°';
    document.getElementById('valRz').innerText = params.rz + '°';
    document.getElementById('valShXY').innerText = params.shxy.toFixed(1);
    document.getElementById('valShXZ').innerText = params.shxz.toFixed(1);

    // 3. Limpiar lienzo
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 4. Dibujar ejes cartesianos de guía
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CENTRO_X, 0); ctx.lineTo(CENTRO_X, canvas.height);
    ctx.moveTo(0, CENTRO_Y); ctx.lineTo(canvas.width, CENTRO_Y);
    ctx.stroke();

    // 5. Aplicar transformaciones 3D
    let verticesTransformados = figuraActual.vertices.map(v => transformarVertice3D(v, params));

    // 6. Proyectar a coordenadas 2D
    let vertices2D = verticesTransformados.map(proyectar3Da2D);

    // 7. Renderizar aristas (Verde esmeralda con grosor dinámico según escala/perspectiva)
    const escalaPromedio = (params.sx + params.sy + params.sz) / 3;
    ctx.strokeStyle = '#10b981';
    for (let arista of figuraActual.aristas) {
        let p1 = vertices2D[arista[0]];
        let p2 = vertices2D[arista[1]];
        let factorMedio = (p1.factor + p2.factor) / 2;
        ctx.lineWidth = Math.max(1.2, 2.2 * escalaPromedio * factorMedio);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
    }

    // 8. Renderizar vértices (Puntos ámbar dorado con radio proporcional)
    ctx.fillStyle = '#f59e0b';
    for (let p of vertices2D) {
        let radio = Math.max(3, 4.5 * p.factor);
        ctx.beginPath();
        ctx.arc(p.x, p.y, radio, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ==============================================================================
// 6. RETO: AUTO-ROTACIÓN CONTINUA SOBRE EJE Y (YAW) CON requestAnimationFrame
// ==============================================================================
function animarAutoRotacion() {
    if (!autoRotando) return;

    const sliderRy = document.getElementById('ry');
    let valorActual = parseFloat(sliderRy.value) + 1.2;
    if (valorActual > 180) {
        valorActual = -180;
    }
    sliderRy.value = valorActual.toFixed(1);

    renderizar();
    idAnimacion = requestAnimationFrame(animarAutoRotacion);
}

document.getElementById('btnAutoRotar').addEventListener('click', function () {
    autoRotando = !autoRotando;
    if (autoRotando) {
        this.innerText = 'Detener Auto-Rotación';
        this.classList.add('activo');
        animarAutoRotacion();
    } else {
        this.innerText = 'Iniciar Auto-Rotación (Yaw)';
        this.classList.remove('activo');
        cancelAnimationFrame(idAnimacion);
    }
});

// Escuchar cambios en los deslizadores y selector de figura
document.querySelectorAll('input[type=range]').forEach(input => {
    input.addEventListener('input', renderizar);
});
document.getElementById('selectorFigura').addEventListener('change', renderizar);

// Ejecución inicial
renderizar();
