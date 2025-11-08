// Global variables
let array = [];
let arraySize = 50;
let speed = 50;
let isSorting = false;
let sortingSteps = [];
let currentStep = 0;
let comparisons = 0;
let swaps = 0;
let animationId = null;

// DOM elements
const barsContainer = document.getElementById('bars-container');
const algorithmSelect = document.getElementById('algorithm');
const speedSlider = document.getElementById('speed');
const speedValue = document.getElementById('speedValue');
const arraySizeSlider = document.getElementById('arraySize');
const sizeValue = document.getElementById('sizeValue');
const generateBtn = document.getElementById('generateBtn');
const sortBtn = document.getElementById('sortBtn');
const stopBtn = document.getElementById('stopBtn');
const comparisonsDisplay = document.getElementById('comparisons');
const swapsDisplay = document.getElementById('swaps');
const statusDisplay = document.getElementById('status');

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    generateArray();
    setupEventListeners();
});

// Event listeners
function setupEventListeners() {
    generateBtn.addEventListener('click', generateArray);
    sortBtn.addEventListener('click', startSorting);
    stopBtn.addEventListener('click', stopSorting);
    
    speedSlider.addEventListener('input', (e) => {
        speed = parseInt(e.target.value);
        speedValue.textContent = speed;
    });
    
    arraySizeSlider.addEventListener('input', (e) => {
        arraySize = parseInt(e.target.value);
        sizeValue.textContent = arraySize;
        if (!isSorting) {
            generateArray();
        }
    });
}

// Generate random array
function generateArray() {
    if (isSorting) return;
    
    array = [];
    for (let i = 0; i < arraySize; i++) {
        array.push(Math.floor(Math.random() * 100) + 1);
    }
    
    comparisons = 0;
    swaps = 0;
    sortingSteps = [];
    currentStep = 0;
    updateStats();
    renderBars();
    statusDisplay.textContent = 'Ready';
}

// Render bars
function renderBars() {
    barsContainer.innerHTML = '';
    const maxValue = Math.max(...array);
    const containerWidth = barsContainer.offsetWidth;
    const barWidth = Math.max(2, (containerWidth / array.length) - 2);
    
    array.forEach((value, index) => {
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = `${(value / maxValue) * 100}%`;
        bar.style.width = `${barWidth}px`;
        bar.dataset.index = index;
        barsContainer.appendChild(bar);
    });
}

// Update statistics
function updateStats() {
    comparisonsDisplay.textContent = comparisons;
    swapsDisplay.textContent = swaps;
}

// Start sorting
function startSorting() {
    if (isSorting || array.length === 0) return;
    
    isSorting = true;
    sortingSteps = [];
    currentStep = 0;
    comparisons = 0;
    swaps = 0;
    updateStats();
    
    sortBtn.disabled = true;
    generateBtn.disabled = true;
    stopBtn.disabled = false;
    statusDisplay.textContent = 'Sorting...';
    
    const algorithm = algorithmSelect.value;
    
    switch (algorithm) {
        case 'quickSort':
            quickSort([...array], 0, array.length - 1);
            break;
        case 'mergeSort':
            mergeSort([...array], 0, array.length - 1);
            break;
        case 'insertionSort':
            insertionSort([...array]);
            break;
        case 'bubbleSort':
            bubbleSort([...array]);
            break;
    }
    
    animateSorting();
}

// Stop sorting
function stopSorting() {
    if (animationId) {
        clearTimeout(animationId);
        animationId = null;
    }
    isSorting = false;
    sortingSteps = [];
    currentStep = 0;
    
    sortBtn.disabled = false;
    generateBtn.disabled = false;
    stopBtn.disabled = true;
    statusDisplay.textContent = 'Stopped';
    
    // Reset bar colors
    document.querySelectorAll('.bar').forEach(bar => {
        bar.classList.remove('comparing', 'swapping', 'sorted', 'pivot');
    });
}

// Animate sorting steps
function animateSorting() {
    if (!isSorting || currentStep >= sortingSteps.length) {
        // Sorting complete
        isSorting = false;
        sortBtn.disabled = false;
        generateBtn.disabled = false;
        stopBtn.disabled = true;
        statusDisplay.textContent = 'Sorted!';
        
        // Mark all bars as sorted
        document.querySelectorAll('.bar').forEach(bar => {
            bar.classList.remove('comparing', 'swapping', 'pivot');
            bar.classList.add('sorted');
        });
        return;
    }
    
    const step = sortingSteps[currentStep];
    const bars = document.querySelectorAll('.bar');
    
    // Reset previous highlights (except sorted)
    bars.forEach(bar => {
        if (!bar.classList.contains('sorted')) {
            bar.classList.remove('comparing', 'swapping', 'pivot');
        }
    });
    
    switch (step.type) {
        case 'compare':
            if (step.indices) {
                step.indices.forEach(idx => {
                    if (bars[idx] && !bars[idx].classList.contains('sorted')) {
                        bars[idx].classList.add('comparing');
                    }
                });
            }
            break;
            
        case 'swap':
            if (step.array) {
                array = [...step.array];
                renderBars();
                // Re-highlight swapped bars after render
                requestAnimationFrame(() => {
                    const newBars = document.querySelectorAll('.bar');
                    if (step.indices) {
                        step.indices.forEach(idx => {
                            if (newBars[idx] && !newBars[idx].classList.contains('sorted')) {
                                newBars[idx].classList.add('swapping');
                            }
                        });
                    }
                });
            } else if (step.indices) {
                step.indices.forEach(idx => {
                    if (bars[idx] && !bars[idx].classList.contains('sorted')) {
                        bars[idx].classList.add('swapping');
                    }
                });
            }
            break;
            
        case 'pivot':
            if (step.index !== undefined && bars[step.index]) {
                bars[step.index].classList.add('pivot');
            }
            break;
            
        case 'merge':
            if (step.array) {
                array = [...step.array];
                renderBars();
            }
            break;
            
        case 'sorted':
            if (step.index !== undefined) {
                const newBars = document.querySelectorAll('.bar');
                if (newBars[step.index]) {
                    newBars[step.index].classList.remove('comparing', 'swapping', 'pivot');
                    newBars[step.index].classList.add('sorted');
                }
            }
            break;
    }
    
    if (step.comparisons !== undefined) {
        comparisons = step.comparisons;
    }
    if (step.swaps !== undefined) {
        swaps = step.swaps;
    }
    updateStats();
    
    currentStep++;
    const delay = Math.max(10, 110 - speed); // Invert speed (higher = faster)
    animationId = setTimeout(() => {
        animateSorting();
    }, delay);
}

// Quick Sort
function quickSort(arr, low, high) {
    if (low < high) {
        const pivotIndex = partition(arr, low, high);
        quickSort(arr, low, pivotIndex - 1);
        quickSort(arr, pivotIndex + 1, high);
    }
}

function partition(arr, low, high) {
    const pivot = arr[high];
    let i = low - 1;
    
    sortingSteps.push({
        type: 'pivot',
        index: high,
        array: [...arr]
    });
    
    for (let j = low; j < high; j++) {
        comparisons++;
        sortingSteps.push({
            type: 'compare',
            indices: [j, high],
            comparisons: comparisons
        });
        
        if (arr[j] < pivot) {
            i++;
            if (i !== j) {
                [arr[i], arr[j]] = [arr[j], arr[i]];
                swaps++;
                sortingSteps.push({
                    type: 'swap',
                    indices: [i, j],
                    array: [...arr],
                    swaps: swaps
                });
            }
        }
    }
    
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    swaps++;
    sortingSteps.push({
        type: 'swap',
        indices: [i + 1, high],
        array: [...arr],
        swaps: swaps
    });
    
    return i + 1;
}

// Merge Sort
function mergeSort(arr, left, right) {
    if (left < right) {
        const mid = Math.floor((left + right) / 2);
        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
    }
}

function merge(arr, left, mid, right) {
    const leftArr = arr.slice(left, mid + 1);
    const rightArr = arr.slice(mid + 1, right + 1);
    
    let i = 0, j = 0, k = left;
    
    while (i < leftArr.length && j < rightArr.length) {
        comparisons++;
        sortingSteps.push({
            type: 'compare',
            indices: [left + i, mid + 1 + j],
            comparisons: comparisons
        });
        
        if (leftArr[i] <= rightArr[j]) {
            arr[k] = leftArr[i];
            i++;
        } else {
            arr[k] = rightArr[j];
            j++;
        }
        
        sortingSteps.push({
            type: 'merge',
            array: [...arr]
        });
        k++;
    }
    
    while (i < leftArr.length) {
        arr[k] = leftArr[i];
        sortingSteps.push({
            type: 'merge',
            array: [...arr]
        });
        i++;
        k++;
    }
    
    while (j < rightArr.length) {
        arr[k] = rightArr[j];
        sortingSteps.push({
            type: 'merge',
            array: [...arr]
        });
        j++;
        k++;
    }
}

// Insertion Sort
function insertionSort(arr) {
    for (let i = 1; i < arr.length; i++) {
        const key = arr[i];
        let j = i - 1;
        
        comparisons++;
        sortingSteps.push({
            type: 'compare',
            indices: [i, j],
            comparisons: comparisons
        });
        
        while (j >= 0 && arr[j] > key) {
            comparisons++;
            sortingSteps.push({
                type: 'compare',
                indices: [j, i],
                comparisons: comparisons
            });
            
            arr[j + 1] = arr[j];
            swaps++;
            sortingSteps.push({
                type: 'swap',
                indices: [j, j + 1],
                array: [...arr],
                swaps: swaps
            });
            j--;
        }
        
        if (j + 1 !== i) {
            arr[j + 1] = key;
            swaps++;
            sortingSteps.push({
                type: 'swap',
                indices: [j + 1, i],
                array: [...arr],
                swaps: swaps
            });
        }
    }
    
    // Mark all as sorted at the end
    for (let i = 0; i < arr.length; i++) {
        sortingSteps.push({
            type: 'sorted',
            index: i
        });
    }
}

// Bubble Sort
function bubbleSort(arr) {
    const n = arr.length;
    
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            comparisons++;
            sortingSteps.push({
                type: 'compare',
                indices: [j, j + 1],
                comparisons: comparisons
            });
            
            if (arr[j] > arr[j + 1]) {
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                swaps++;
                sortingSteps.push({
                    type: 'swap',
                    indices: [j, j + 1],
                    array: [...arr],
                    swaps: swaps
                });
            }
        }
        
        // Mark the last element as sorted
        sortingSteps.push({
            type: 'sorted',
            index: n - i - 1
        });
    }
    
    // Mark first element as sorted
    sortingSteps.push({
        type: 'sorted',
        index: 0
    });
}

