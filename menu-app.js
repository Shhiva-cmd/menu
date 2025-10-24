// Spoonacular API configuration
const API_KEY = 'YOUR_SPOONACULAR_API_KEY'; // Get your API key from: https://spoonacular.com/food-api
const BASE_URL = 'https://api.spoonacular.com/recipes';

// Menu data structure
let menuItems = [];
let currentCategory = 'all';

// DOM Elements
const menuContainer = document.getElementById('menu-container');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const categoryButtons = document.querySelectorAll('.category-filter button');
const modal = document.getElementById('rating-modal');
const closeBtn = document.querySelector('.close-btn');
const ratingStars = document.querySelectorAll('.rating-stars i');
const submitRatingBtn = document.getElementById('submit-rating');

// Initialize menu data
async function initializeMenu() {
    try {
        // Fetch random recipes from Spoonacular API
        const response = await fetch(
            `${BASE_URL}/random?apiKey=${API_KEY}&number=12&tags=main course,dessert,appetizer`
        );
        const data = await response.json();
        
        // Transform API data into our menu format
        // Prices are generated in Indian Rupees (₹) and images fall back to curated external links when missing
        const curatedImages = {
            appetizers: 'https://picsum.photos/seed/appetizer/800/600',
            main: 'https://picsum.photos/seed/maincourse/800/600',
            desserts: 'https://picsum.photos/seed/dessert/800/600',
            default: 'https://picsum.photos/seed/food/800/600'
        };

        menuItems = data.recipes.map(recipe => ({
            id: recipe.id,
            name: recipe.title,
            category: recipe.dishTypes[0] || 'main',
            description: (recipe.summary || '').replace(/<[^>]+>/g, '').split('.')[0] + '.',
            // Random price between ₹150 and ₹700 (whole rupees)
            price: (Math.random() * 550 + 150).toFixed(0),
            image: recipe.image || curatedImages[recipe.dishTypes[0]] || curatedImages.default,
            rating: {
                average: (Math.random() * 2 + 3).toFixed(1),
                count: Math.floor(Math.random() * 50 + 10)
            },
            ratings: [] // Store individual ratings
        }));

        displayMenu(menuItems);
    } catch (error) {
        console.error('Error fetching menu items:', error);
        // Display sample menu items if API fails
        displaySampleMenu();
    }
}

// Display sample menu items (fallback)
function displaySampleMenu() {
    const sampleMenu = [
        {
            id: 1,
            name: "Classic Caesar Salad",
            category: "appetizers",
            description: "Crisp romaine lettuce, parmesan cheese, croutons, and our house-made Caesar dressing",
            // price in rupees
            price: "199",
            // curated external images (picsum seeded)
            image: "https://picsum.photos/seed/caesar-salad/800/600",
            rating: { average: 4.5, count: 28 }
        },
        {
            id: 2,
            name: "Grilled Salmon",
            category: "main",
            description: "Fresh Atlantic salmon, grilled to perfection with herbs and lemon",
            price: "599",
            image: "https://picsum.photos/seed/grilled-salmon/800/600",
            rating: { average: 4.8, count: 42 }
        },
        {
            id: 3,
            name: "Chocolate Lava Cake",
            category: "desserts",
            description: "Warm chocolate cake with a molten center, served with vanilla ice cream",
            price: "149",
            image: "https://picsum.photos/seed/chocolate-lava-cake/800/600",
            rating: { average: 4.9, count: 35 }
        }
    ];
    menuItems = sampleMenu;
    displayMenu(sampleMenu);
}

// Display menu items
function displayMenu(items) {
    menuContainer.innerHTML = '';
    
    items.forEach(item => {
        if (currentCategory === 'all' || item.category === currentCategory) {
            const menuItem = document.createElement('div');
            menuItem.classList.add('menu-item');
            menuItem.innerHTML = `
                <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/300x200?text=Menu+Item'">
                <div class="menu-item-content">
                    <div class="menu-item-header">
                        <h3 class="menu-item-title">${item.name}</h3>
                        <span class="menu-item-price">₹${item.price}</span>
                    </div>
                    <p class="menu-item-description">${item.description}</p>
                    <div class="menu-item-footer">
                        <div class="rating">
                            <div class="stars">
                                ${getStarRating(item.rating.average)}
                            </div>
                            <span class="rating-count">(${item.rating.count})</span>
                        </div>
                        <button class="rate-button" onclick="openRatingModal(${item.id})">Rate</button>
                    </div>
                </div>
            `;
            menuContainer.appendChild(menuItem);
        }
    });
}

// Generate star rating HTML
function getStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';
    
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === fullStars && hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

// Modal functionality
function openRatingModal(itemId) {
    const item = menuItems.find(item => item.id === itemId);
    if (!item) return;

    document.getElementById('modal-dish-image').src = item.image;
    document.getElementById('modal-dish-name').textContent = item.name;
    modal.style.display = 'block';
    modal.dataset.itemId = itemId;
}

// Event Listeners
categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
        categoryButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentCategory = button.dataset.category;
        displayMenu(menuItems);
    });
});

searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredItems = menuItems.filter(item => 
        item.name.toLowerCase().includes(searchTerm) ||
        item.description.toLowerCase().includes(searchTerm)
    );
    displayMenu(filteredItems);
});

closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Star rating interaction
let currentRating = 0;
ratingStars.forEach(star => {
    star.addEventListener('mouseover', function() {
        const rating = this.dataset.rating;
        updateStarDisplay(rating);
    });

    star.addEventListener('click', function() {
        currentRating = this.dataset.rating;
    });
});

document.querySelector('.rating-stars').addEventListener('mouseleave', () => {
    updateStarDisplay(currentRating);
});

function updateStarDisplay(rating) {
    ratingStars.forEach(star => {
        star.classList.toggle('active', star.dataset.rating <= rating);
    });
}

submitRatingBtn.addEventListener('click', () => {
    if (!currentRating) {
        alert('Please select a rating');
        return;
    }

    const itemId = parseInt(modal.dataset.itemId);
    const comment = document.getElementById('rating-comment').value;
    submitRating(itemId, currentRating, comment);
});

function submitRating(itemId, rating, comment) {
    const item = menuItems.find(item => item.id === itemId);
    if (!item) return;

    // Add new rating
    item.ratings.push({ rating: parseInt(rating), comment });
    
    // Update average rating
    const totalRatings = item.ratings.length;
    const ratingSum = item.ratings.reduce((sum, r) => sum + r.rating, 0);
    item.rating.average = (ratingSum / totalRatings).toFixed(1);
    item.rating.count++;

    // Update display
    displayMenu(menuItems);
    modal.style.display = 'none';
    
    // Reset modal
    currentRating = 0;
    document.getElementById('rating-comment').value = '';
    updateStarDisplay(0);

    // Show success message
    showNotification('Rating submitted successfully!');
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.classList.add('notification');
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize the menu when the page loads
initializeMenu();