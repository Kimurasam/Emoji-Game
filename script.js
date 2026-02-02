// Game State
let discoveredEmojis = new Set(['🔥', '💧', '🪵', '💨']);
let craftingZoneEmojis = [];

// Recipes - key format: "emoji1+emoji2" (alphabetically sorted)
const recipes = {
    // Basic combinations
    '🔥+🪵': '🔥🪵', // Fire + Wood = Campfire
    '🔥+💧': '💨', // Fire + Water = Steam (already exists, but shows steam)
    '💧+🪵': '🌱', // Water + Wood = Plant
    '💨+💧': '☁️', // Wind + Water = Cloud
    '🔥+💨': '💥', // Fire + Wind = Explosion
    '🪵+💨': '🍃', // Wood + Wind = Leaf
    
    // Advanced combinations
    '☁️+☁️': '⛈️', // Cloud + Cloud = Storm
    '☁️+🔥': '⚡', // Cloud + Fire = Lightning
    '💧+🌱': '🌿', // Water + Plant = Herb
    '🔥+🌱': '🌾', // Fire + Plant = Wheat
    '🌱+🌱': '🌳', // Plant + Plant = Tree
    '🌿+🔥': '💊', // Herb + Fire = Medicine
    '🌾+🪵': '🏠', // Wheat + Wood = House
    '💧+💧': '🌊', // Water + Water = Ocean
    '🔥+🔥': '🌋', // Fire + Fire = Volcano
    '🌊+🔥': '🐚', // Ocean + Fire = Shell
    '🌳+🔥': '🔥🪵', // Tree + Fire = Campfire
    '⚡+🌳': '🔥', // Lightning + Tree = Fire (creates existing element)
    '🌋+💧': '🪨', // Volcano + Water = Rock
    '💨+💨': '🌪️', // Wind + Wind = Tornado
    '🌪️+🌊': '🌀', // Tornado + Ocean = Hurricane
    '🪨+🔥': '🗿', // Rock + Fire = Stone Monument
    '🪨+🪨': '⛰️', // Rock + Rock = Mountain
    '⛰️+☁️': '🏔️', // Mountain + Cloud = Snow Mountain
    '💧+🏔️': '❄️', // Water + Snow Mountain = Ice
    '❄️+💧': '⛄', // Ice + Water = Snowman
    '🌱+⛈️': '🌻', // Plant + Storm = Sunflower
    '🌻+🔥': '🌻', // Sunflower + Fire = Sunflower (absorbs fire)
    '🌊+💨': '🌊', // Ocean + Wind = Wave (stronger ocean)
    '🍃+🍃': '🌿', // Leaf + Leaf = Herb
    '💥+🪨': '💎', // Explosion + Rock = Diamond
    '🔥🪵+💧': '🔥', // Campfire + Water = Fire
    '🏠+🌳': '🏡', // House + Tree = Home with garden
    '🌳+💧': '🍎', // Tree + Water = Apple
    '🍎+🔥': '🥧', // Apple + Fire = Pie
};

// Recipe descriptions for discovery notifications
const recipeDescriptions = {
    '🔥🪵': 'Campfire',
    '💨': 'Steam',
    '🌱': 'Plant',
    '☁️': 'Cloud',
    '💥': 'Explosion',
    '🍃': 'Leaf',
    '⛈️': 'Storm',
    '⚡': 'Lightning',
    '🌿': 'Herb',
    '🌾': 'Wheat',
    '🌳': 'Tree',
    '💊': 'Medicine',
    '🏠': 'House',
    '🌊': 'Ocean',
    '🌋': 'Volcano',
    '🐚': 'Shell',
    '🪨': 'Rock',
    '🌪️': 'Tornado',
    '🌀': 'Hurricane',
    '🗿': 'Stone Monument',
    '⛰️': 'Mountain',
    '🏔️': 'Snow Mountain',
    '❄️': 'Ice',
    '⛄': 'Snowman',
    '🌻': 'Sunflower',
    '💎': 'Diamond',
    '🏡': 'Home',
    '🍎': 'Apple',
    '🥧': 'Pie'
};

// Initialize the game
function initGame() {
    renderEmojiList();
    setupEventListeners();
    updateDiscoveredCount();
}

// Render emoji list
function renderEmojiList() {
    const emojiList = document.getElementById('emojiList');
    emojiList.innerHTML = '';
    
    const sortedEmojis = Array.from(discoveredEmojis).sort();
    
    sortedEmojis.forEach(emoji => {
        const emojiElement = createEmojiElement(emoji);
        emojiList.appendChild(emojiElement);
    });
}

// Create draggable emoji element
function createEmojiElement(emoji, isNew = false) {
    const div = document.createElement('div');
    div.className = 'emoji';
    div.draggable = true;
    div.textContent = emoji;
    div.dataset.emoji = emoji;
    
    if (isNew) {
        div.classList.add('new-discovery');
        div.classList.add('is-new');
        setTimeout(() => div.classList.remove('is-new'), 3000);
    }
    
    // Drag events
    div.addEventListener('dragstart', handleDragStart);
    div.addEventListener('dragend', handleDragEnd);
    
    return div;
}

// Drag and Drop Handlers
function handleDragStart(e) {
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', e.target.dataset.emoji);
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
}

function handleDragEnter(e) {
    if (e.target.classList.contains('crafting-zone')) {
        e.target.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    if (e.target.classList.contains('crafting-zone')) {
        e.target.classList.remove('drag-over');
    }
}

function handleDrop(e) {
    e.preventDefault();
    const craftingZone = document.getElementById('craftingZone');
    craftingZone.classList.remove('drag-over');
    
    const emoji = e.dataTransfer.getData('text/plain');
    
    // Add emoji to crafting zone
    const emojiElement = createEmojiElement(emoji);
    emojiElement.classList.add('jiggle');
    craftingZone.appendChild(emojiElement);
    craftingZoneEmojis.push(emoji);
    
    // Check for recipes
    if (craftingZoneEmojis.length >= 2) {
        checkRecipes();
    }
}

// Check for valid recipes
function checkRecipes() {
    if (craftingZoneEmojis.length < 2) return;
    
    // Try all pairs of emojis in the crafting zone
    for (let i = 0; i < craftingZoneEmojis.length; i++) {
        for (let j = i + 1; j < craftingZoneEmojis.length; j++) {
            const emoji1 = craftingZoneEmojis[i];
            const emoji2 = craftingZoneEmojis[j];
            
            // Create recipe key (alphabetically sorted)
            const recipeKey = [emoji1, emoji2].sort().join('+');
            
            if (recipes[recipeKey]) {
                const result = recipes[recipeKey];
                discoverEmoji(result, emoji1, emoji2);
                
                // Remove used emojis from crafting zone
                craftingZoneEmojis.splice(j, 1);
                craftingZoneEmojis.splice(i, 1);
                
                // Update visual
                const craftingZone = document.getElementById('craftingZone');
                const emojiElements = craftingZone.querySelectorAll('.emoji');
                
                // Find and remove the two combined emojis
                let removed = 0;
                for (let k = emojiElements.length - 1; k >= 0 && removed < 2; k--) {
                    const elem = emojiElements[k];
                    if (elem.dataset.emoji === emoji1 || elem.dataset.emoji === emoji2) {
                        elem.style.transition = 'all 0.3s ease';
                        elem.style.opacity = '0';
                        elem.style.transform = 'scale(0)';
                        setTimeout(() => elem.remove(), 300);
                        removed++;
                    }
                }
                
                // Add result to crafting zone
                setTimeout(() => {
                    const resultElement = createEmojiElement(result);
                    resultElement.classList.add('new-discovery');
                    craftingZone.appendChild(resultElement);
                    craftingZoneEmojis.push(result);
                }, 400);
                
                return; // Only process one recipe at a time
            }
        }
    }
}

// Discover new emoji
function discoverEmoji(emoji, ingredient1, ingredient2) {
    const isNew = !discoveredEmojis.has(emoji);
    
    if (isNew) {
        discoveredEmojis.add(emoji);
        renderEmojiList();
        updateDiscoveredCount();
        showDiscoveryNotification(emoji, ingredient1, ingredient2);
    }
}

// Show discovery notification
function showDiscoveryNotification(emoji, ingredient1, ingredient2) {
    const notification = document.getElementById('discoveryNotification');
    const text = notification.querySelector('.discovery-text');
    
    const name = recipeDescriptions[emoji] || 'New Element';
    text.innerHTML = `🎉 Discovered: ${emoji} ${name}!<br><small>${ingredient1} + ${ingredient2}</small>`;
    
    notification.classList.remove('hide');
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
        notification.classList.add('hide');
        setTimeout(() => notification.classList.remove('hide'), 500);
    }, 3000);
}

// Update discovered count
function updateDiscoveredCount() {
    document.getElementById('discoveredCount').textContent = discoveredEmojis.size;
}

// Clear crafting zone
function clearCraftingZone() {
    const craftingZone = document.getElementById('craftingZone');
    const emojis = craftingZone.querySelectorAll('.emoji');
    
    emojis.forEach(emoji => {
        emoji.style.transition = 'all 0.3s ease';
        emoji.style.opacity = '0';
        emoji.style.transform = 'scale(0) rotate(180deg)';
    });
    
    setTimeout(() => {
        craftingZone.innerHTML = '<p class="hint">Drag emojis here to combine them!</p>';
        craftingZoneEmojis = [];
    }, 300);
}

// Reset game
function resetGame() {
    if (confirm('Are you sure you want to reset the game? All progress will be lost.')) {
        discoveredEmojis = new Set(['🔥', '💧', '🪵', '💨']);
        clearCraftingZone();
        renderEmojiList();
        updateDiscoveredCount();
        
        // Show reset notification
        const notification = document.getElementById('discoveryNotification');
        const text = notification.querySelector('.discovery-text');
        text.innerHTML = '🔄 Game Reset!';
        notification.style.background = 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)';
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
            notification.style.background = 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)';
        }, 2000);
    }
}

// Setup event listeners
function setupEventListeners() {
    const craftingZone = document.getElementById('craftingZone');
    
    craftingZone.addEventListener('dragover', handleDragOver);
    craftingZone.addEventListener('dragenter', handleDragEnter);
    craftingZone.addEventListener('dragleave', handleDragLeave);
    craftingZone.addEventListener('drop', handleDrop);
    
    document.getElementById('clearBtn').addEventListener('click', clearCraftingZone);
    document.getElementById('resetBtn').addEventListener('click', resetGame);
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', initGame);
