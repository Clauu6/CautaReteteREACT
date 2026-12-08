
/*function App() {
  return (
    <h1>Noul site scris in REACT!</h1>
  );
}

export default App;*/


/*
import React, { useState, useEffect } from 'react';

function App() {
  const [recipes, setRecipes] = useState([]);
  const [ingredient, setIngredient] = useState('');
  const [loading, setLoading] = useState(false);

  // 1. Funcție pentru a încărca rețetele (implicit sau după căutare)
  const fetchRecipes = async (query = 'Seafood') => {
    setLoading(true);
    try {
      // Căutăm după ingrediente sau categorie folosind TheMealDB API
      const response = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?c=${query}`
      );
      const data = await response.json();
      setRecipes(data.meals || []);
    } catch (error) {
      console.error("Eroare la preluarea datelor:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Încarcă rețetele din categoria Seafood la prima deschidere
  useEffect(() => {
    fetchRecipes('Seafood');
  }, []);

  // 3. Căutare când utilizatorul apasă butonul "Search Recipes"
  const handleSearch = (e) => {
    e.preventDefault();
    if (ingredient.trim()) {
      fetchRecipes(ingredient);
    }
  };

  return (
    <div className="container">
      {// Header }
      <header className="header">
        <h1>Culinary Hub</h1>
        <p>Find inspiration for your next meal in seconds</p>
      </header>

      {// Formularul de Căutare }
      <form onSubmit={handleSearch} className="search-box">
        <div className="input-group">
          <label>Main Ingredient:</label>
          <input
            type="text"
            placeholder="e.g. Chicken, Pasta, Rice..."
            value={ingredient}
            onChange={(e) => setIngredient(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-search">
          Search Recipes
        </button>
      </form>

      {// Lista de Rețete Generată Dinamic }
      {loading ? (
        <p className="loading">Se încarcă rețetele...</p>
      ) : (
        <div className="recipes-grid">
          {recipes.map((meal) => (
            <div key={meal.idMeal} className="recipe-card">
              <div className="image-container">
                <img src={meal.strMealThumb} alt={meal.strMeal} />
                <button className="favorite-btn">♥</button>
              </div>
              <div className="card-content">
                <h3>{meal.strMeal}</h3>
                <span className="badge">Category: Seafood</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;

*/

import React, { useState, useEffect } from 'react';
import './style.css'; // Refolosim exact același fișier CSS

export default function App() {
  // Stările aplicației (înlocuiesc variabilele globale și manipularea DOM)
  const [searchInput, setSearchInput] = useState('');
  const [categorySelect, setCategorySelect] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    return JSON.parse(localStorage.getItem('myFavoriteRecipes')) || [];
  });
  const [currentTab, setCurrentTab] = useState('all');
  const [loading, setLoading] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState(null);

  // Salvăm automat în localStorage de fiecare dată când se modifică lista de favorite
  useEffect(() => {
    localStorage.setItem('myFavoriteRecipes', JSON.stringify(favorites));
  }, [favorites]);

  // Adaugă sau elimină din favorite
  const toggleFavorite = (mealId) => {
    setFavorites((prev) =>
      prev.includes(mealId) ? prev.filter((id) => id !== mealId) : [...prev, mealId]
    );
  };

  // Căutare din formular
  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setCurrentTab('all');
    setLoading(true);

    try {
      if (categorySelect && !searchInput.trim()) {
        const res = await fetch(
          `https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(categorySelect)}`
        );
        const data = await res.json();
        if (!data.meals) {
          setRecipes([]);
        } else {
          const fullMeals = await Promise.all(
            data.meals.slice(0, 12).map(async (meal) => {
              const detailRes = await fetch(
                `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`
              );
              const detailData = await detailRes.json();
              return detailData.meals[0];
            })
          );
          setRecipes(fullMeals);
        }
      } else if (searchInput.trim()) {
        const res = await fetch(
          `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchInput.trim())}`
        );
        const data = await res.json();
        setRecipes(data.meals || []);
      } else {
        setRecipes([]);
      }
    } catch (error) {
      console.error('API Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Comutare între tab-uri
  const handleSwitchTab = async (tab) => {
    setCurrentTab(tab);
    if (tab === 'favorites') {
      if (favorites.length === 0) {
        setRecipes([]);
        return;
      }
      setLoading(true);
      try {
        const favMeals = await Promise.all(
          favorites.map(async (id) => {
            const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
            const data = await res.json();
            return data.meals[0];
          })
        );
        setRecipes(favMeals);
      } finally {
        setLoading(false);
      }
    } else {
      handleSearch();
    }
  };

  // Extragem lista de ingrediente pentru fereastra modală
  const getIngredients = (meal) => {
    const list = [];
    for (let i = 1; i <= 20; i++) {
      if (meal[`strIngredient${i}`] && meal[`strIngredient${i}`].trim() !== '') {
        list.push(`${meal[`strMeasure${i}`] || ''} ${meal[`strIngredient${i}`]}`);
      }
    }
    return list;
  };

  return (
    <div>
      {/* Hero Header */}
      <header className="hero">
        <div className="hero-content">
          <h1>Culinary Hub</h1>
          <p>Find inspiration for your next meal in seconds</p>
        </div>
      </header>

      <main className="container">
        {/* Filter Form */}
        <form onSubmit={handleSearch} className="filter-card">
          <div className="form-row">
            <div className="input-group">
              <label htmlFor="searchInput">Main Ingredient:</label>
              <input
                type="search"
                id="searchInput"
                placeholder="e.g. Chicken, Pasta, Rice..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label htmlFor="categorySelect">Category:</label>
              <select
                id="categorySelect"
                value={categorySelect}
                onChange={(e) => setCategorySelect(e.target.value)}
              >
                <option value="">All Categories</option>
                <option value="Seafood">Seafood</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Dessert">Dessert</option>
                <option value="Beef">Beef</option>
                <option value="Chicken">Chicken</option>
              </select>
            </div>
          </div>

          <div className="button-group">
            <button type="submit" className="btn btn-primary">
              Search Recipes
            </button>
          </div>
        </form>

        {/* Navigation Tabs */}
        <div className="tabs">
          <button
            className={`tab-btn ${currentTab === 'all' ? 'active' : ''}`}
            onClick={() => handleSwitchTab('all')}
          >
            All Recipes
          </button>
          <button
            className={`tab-btn ${currentTab === 'favorites' ? 'active' : ''}`}
            onClick={() => handleSwitchTab('favorites')}
          >
            Saved Recipes ({favorites.length})
          </button>
        </div>

        {/* Results Grid */}
        <section className="recipe-grid">
          {loading ? (
            <p style={{ gridColumn: '1/-1', textAlign: 'center' }}>Loading recipes...</p>
          ) : recipes.length === 0 ? (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#64748b' }}>
              {currentTab === 'favorites'
                ? 'No saved recipes yet.'
                : 'Use the search bar above to find delicious recipes!'}
            </p>
          ) : (
            recipes.map((meal) => {
              const isFav = favorites.includes(meal.idMeal);
              return (
                <article key={meal.idMeal} className="card">
                  <button
                    className="fav-btn"
                    onClick={() => toggleFavorite(meal.idMeal)}
                    title="Save for later"
                  >
                    {isFav ? 'Saved' : 'Save'}
                  </button>
                  <img
                    src={meal.strMealThumb}
                    alt={meal.strMeal}
                    onClick={() => setSelectedMeal(meal)}
                  />
                  <div className="card-body" onClick={() => setSelectedMeal(meal)}>
                    <h3 className="card-title">{meal.strMeal}</h3>
                    <div className="badge-group">
                      {meal.strCategory && (
                        <span className="badge">Category: {meal.strCategory}</span>
                      )}
                      {meal.strArea && <span className="badge">Area: {meal.strArea}</span>}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Modal for Recipe Details */}
        {selectedMeal && (
          <div className="modal-overlay" onClick={() => setSelectedMeal(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={() => setSelectedMeal(null)}>
                &times;
              </button>
              <img
                src={selectedMeal.strMealThumb}
                alt={selectedMeal.strMeal}
                style={{ width: '100%', height: '250px', objectFit: 'cover', borderRadius: '12px' }}
              />
              <h2 style={{ marginTop: '1rem' }}>{selectedMeal.strMeal}</h2>
              <p style={{ color: '#64748b', marginBottom: '1rem' }}>
                Category: <strong>{selectedMeal.strCategory}</strong> | Area:{' '}
                <strong>{selectedMeal.strArea}</strong>
              </p>
              <h3>Ingredients:</h3>
              <ul style={{ margin: '0.5rem 0 1.5rem 1.5rem' }}>
                {getIngredients(selectedMeal).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
              <h3>Instructions:</h3>
              <p className="instructions-text">{selectedMeal.strInstructions}</p>
            </div>
          </div>
        )}
      </main>

      <footer>
        <p>&copy; 2026 Web Project. Data provided by TheMealDB API.</p>
      </footer>
    </div>
  );
}