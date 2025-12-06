// composition.js - VERSIÓN CORREGIDA CON SINCRONIZACIÓN
const nfcIndexSpan = document.getElementById('nfc-index');
const chordSpan = document.getElementById('chord');
const startButton = document.getElementById('start-button');

const chords = ['Bb-9', 'F-9', 'Eb^9', 'C-9'];
let chordSequence;
let nfcIndexes;
let isPlaying = false;
let currentIndex = 0;

async function setup() {
    startButton.disabled = true;
    startButton.textContent = 'Loading...';
    
    try {
        await initStrudel();
        console.log('✅ Strudel inicializado');
        
        const response = await fetch('/data');
        const data = await response.json();
        
        nfcIndexes = data.map(row => row.nfc_index);
        chordSequence = nfcIndexes.map(index => chords[index % chords.length]);
        
        console.log('✅', chordSequence.length, 'acordes cargados');
        
        startButton.disabled = false;
        startButton.textContent = 'Start';
        
    } catch (error) {
        console.error('Error:', error);
        startButton.textContent = 'Error';
    }
}

function playSequence() {
    if (!chordSequence || chordSequence.length === 0) return;
    
    // Configurar tempo
    // setcps(0.75);
    const msPerChord = 2000; // 1/0.75 * 1000 = 1333ms
    
    console.log(`⏱️ ${msPerChord}ms por acorde`);
    
    // Crear la secuencia completa
    const chordString = `<${chordSequence.join(' ')}>`;
    
    // 1. PRIMERO actualizar el display con el primer acorde
    updateDisplay();
    
    // 2. LUEGO iniciar el audio (con un pequeño delay si es necesario)
    setTimeout(() => {
        try {
            chord(chordString)
                .dict('ireal')
                .voicing()
                .room(0.5)
                .play();
            console.log('🎵 Audio iniciado');
        } catch (error) {
            console.error('Error audio:', error);
            chord(chordString).voicing().room(0.3).play();
        }
    }, 100); // Pequeño delay de 100ms para sincronización
    
    // 3. Configurar el ciclo de actualización del display
    startDisplayCycle(msPerChord);
    
    isPlaying = true;
    startButton.textContent = 'Stop';
}

function updateDisplay() {
    if (!chordSequence || chordSequence.length === 0) return;
    
    const chord = chordSequence[currentIndex];
    const index = nfcIndexes[currentIndex];
    
    // Actualizar UI
    nfcIndexSpan.textContent = index;
    chordSpan.textContent = chord;
    
    console.log(`🎹 ${currentIndex + 1}/${chordSequence.length}: ${chord} (NFC: ${index})`);
}

function startDisplayCycle(msPerChord) {
    currentIndex = 0;
    
    // Limpiar ciclo anterior
    if (window.displayCycle) {
        clearInterval(window.displayCycle);
    }
    
    // Actualizar inmediatamente el primer acorde
    updateDisplay();
    
    // Configurar ciclo para siguientes acordes
    window.displayCycle = setInterval(() => {
        // Avanzar al siguiente acorde
        currentIndex = (currentIndex + 1) % chordSequence.length;
        
        // Actualizar display
        updateDisplay();
        
        // Si volvemos al inicio
        if (currentIndex === 0) {
            console.log('🔄 Reiniciando secuencia...');
        }
    }, msPerChord);
}

function stopSequence() {
    isPlaying = false;
    
    // Detener audio
    if (typeof hush === 'function') {
        hush();
    }
    
    // Detener ciclo de display
    if (window.displayCycle) {
        clearInterval(window.displayCycle);
        window.displayCycle = null;
    }
    
    // Resetear UI
    startButton.textContent = 'Start';
    nfcIndexSpan.textContent = '-';
    chordSpan.textContent = '-';
    
    console.log('⏹️ Detenido');
}

startButton.addEventListener('click', () => {
    if (!isPlaying) {
        playSequence();
    } else {
        stopSequence();
    }
});

// Inicializar
setup();