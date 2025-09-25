 const API_KEY = '60b22a1050d34a89eaffed57f584f84f';
        
      
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const locationBtn = document.getElementById('location-btn');
        const celsiusBtn = document.getElementById('celsius-btn');
        const fahrenheitBtn = document.getElementById('fahrenheit-btn');
        const recentList = document.getElementById('recent-list');
        const currentLoading = document.getElementById('current-loading');
        const currentWeatherContent = document.getElementById('current-weather-content');
        const forecastLoading = document.getElementById('forecast-loading');
        const forecastContainer = document.getElementById('forecast-container');
        const errorMessage = document.getElementById('error-message');
        
        
        const locationElement = document.getElementById('location');
        const dateElement = document.getElementById('date');
        const weatherIcon = document.getElementById('weather-icon');
        const temperatureElement = document.getElementById('temperature');
        const descriptionElement = document.getElementById('description');
        const windSpeedElement = document.getElementById('wind-speed');
        const humidityElement = document.getElementById('humidity');
        const feelsLikeElement = document.getElementById('feels-like');
        const pressureElement = document.getElementById('pressure');
        
     
        let currentUnit = 'metric'; 
        let recentSearches = JSON.parse(localStorage.getItem('recentSearches')) || [];
        let currentWeatherData = null;
        
       
        document.addEventListener('DOMContentLoaded', function() {
            updateRecentSearches();
          
            getLocationWeather();
            
           
            celsiusBtn.addEventListener('click', () => toggleUnits('metric'));
            fahrenheitBtn.addEventListener('click', () => toggleUnits('imperial'));
        });
        
      
        searchBtn.addEventListener('click', function() {
            const city = searchInput.value.trim();
            if (city) {
                getWeatherByCity(city);
            }
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const city = searchInput.value.trim();
                if (city) {
                    getWeatherByCity(city);
                }
            }
        });
        
        locationBtn.addEventListener('click', getLocationWeather);
        
      
        function getWeatherByCity(city) {
            showLoading();
            hideError();
            
          
            fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${currentUnit}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('City not found');
                    }
                    return response.json();
                })
                .then(data => {
            
                    return fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=${currentUnit}`)
                        .then(response => {
                            if (!response.ok) {
                                throw new Error('Forecast not available');
                            }
                            return response.json();
                        })
                        .then(forecastData => {
                            processWeatherData(data, forecastData);
                            addToRecentSearches(city);
                            searchInput.value = '';
                        });
                })
                .catch(error => {
                    hideLoading();
                    showError(error.message);
                });
        }
        
      
        function getLocationWeather() {
            showLoading();
            hideError();
            
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    position => {
                        const lat = position.coords.latitude;
                        const lon = position.coords.longitude;
                        
                   
                        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`)
                            .then(response => {
                                if (!response.ok) {
                                    throw new Error('Location weather not available');
                                }
                                return response.json();
                            })
                            .then(data => {
                              
                                return fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`)
                                    .then(response => {
                                        if (!response.ok) {
                                            throw new Error('Forecast not available');
                                        }
                                        return response.json();
                                    })
                                    .then(forecastData => {
                                        processWeatherData(data, forecastData);
                                        addToRecentSearches('Current Location');
                                    });
                            })
                            .catch(error => {
                                hideLoading();
                                showError(error.message);
                            });
                    },
                    error => {
                        hideLoading();
                        showError('Unable to retrieve your location. Please try searching for a city instead.');
                    }
                );
            } else {
                hideLoading();
                showError('Geolocation is not supported by your browser. Please search for a city instead.');
            }
        }
        
      
        function processWeatherData(weatherData, forecastData) {
       
            currentWeatherData = weatherData;
            
   
            locationElement.textContent = `${weatherData.name}, ${weatherData.sys.country}`;
            dateElement.textContent = new Date(weatherData.dt * 1000).toLocaleDateString('en-US', { 
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
            });
            
   
            const iconCode = weatherData.weather[0].icon;
            weatherIcon.className = `fas ${getWeatherIcon(iconCode)}`;
            
            temperatureElement.textContent = `${Math.round(weatherData.main.temp)}°${currentUnit === 'metric' ? 'C' : 'F'}`;
            descriptionElement.textContent = weatherData.weather[0].description;
            
  
            windSpeedElement.textContent = `${weatherData.wind.speed} ${currentUnit === 'metric' ? 'm/s' : 'mph'}`;
            humidityElement.textContent = `${weatherData.main.humidity}%`;
            feelsLikeElement.textContent = `${Math.round(weatherData.main.feels_like)}°${currentUnit === 'metric' ? 'C' : 'F'}`;
            pressureElement.textContent = `${weatherData.main.pressure} hPa`;
            
  
            const forecastDays = [];
            const dailyForecasts = {};
            
          
            forecastData.list.forEach(item => {
                const date = new Date(item.dt * 1000).toLocaleDateString('en-US', { 
                    weekday: 'short', month: 'short', day: 'numeric' 
                });
                
                if (!dailyForecasts[date]) {
                    dailyForecasts[date] = {
                        temps: [],
                        descriptions: [],
                        icons: []
                    };
                }
                
                dailyForecasts[date].temps.push(item.main.temp);
                dailyForecasts[date].descriptions.push(item.weather[0].description);
                dailyForecasts[date].icons.push(item.weather[0].icon);
            });
            
  
            const dates = Object.keys(dailyForecasts).slice(0, 5);
            dates.forEach(date => {
                const dayData = dailyForecasts[date];
                const avgTemp = dayData.temps.reduce((a, b) => a + b, 0) / dayData.temps.length;
       
                const description = mode(dayData.descriptions);
              
                const icon = dayData.icons[Math.floor(dayData.icons.length / 2)];
                
                forecastDays.push({
                    date: date,
                    temperature: Math.round(avgTemp),
                    description: description,
                    icon: icon
                });
            });
            
            updateForecastUI(forecastDays);
            
      
            hideLoading();
            currentWeatherContent.style.display = 'block';
            forecastContainer.style.display = 'grid';
        }
        

        function updateForecastUI(forecastData) {
            forecastContainer.innerHTML = '';
            
            forecastData.forEach(day => {
                const forecastDay = document.createElement('div');
                forecastDay.className = 'forecast-day';
                
                forecastDay.innerHTML = `
                    <div class="forecast-date">${day.date}</div>
                    <div class="forecast-icon"><i class="fas ${getWeatherIcon(day.icon)}"></i></div>
                    <div class="forecast-temp">${day.temperature}°${currentUnit === 'metric' ? 'C' : 'F'}</div>
                    <div class="forecast-desc">${day.description}</div>
                `;
                
                forecastContainer.appendChild(forecastDay);
            });
        }
        
     
        function toggleUnits(unit) {
            if (currentUnit === unit) return;
            
            currentUnit = unit;
            
          
            celsiusBtn.classList.toggle('active', unit === 'metric');
            fahrenheitBtn.classList.toggle('active', unit === 'imperial');
            
          s
            if (currentWeatherData) {
                showLoading();
                
              
                const lat = currentWeatherData.coord.lat;
                const lon = currentWeatherData.coord.lon;
                
                fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`)
                    .then(response => response.json())
                    .then(data => {
                        return fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`)
                            .then(response => response.json())
                            .then(forecastData => {
                                processWeatherData(data, forecastData);
                            });
                    })
                    .catch(error => {
                        hideLoading();
                        showError('Error updating units');
                    });
            }
        }
        
     
        function getWeatherIcon(code) {
            const iconMap = {
                '01d': 'fa-sun',
                '01n': 'fa-moon',
                '02d': 'fa-cloud-sun',
                '02n': 'fa-cloud-moon',
                '03d': 'fa-cloud',
                '03n': 'fa-cloud',
                '04d': 'fa-cloud',
                '04n': 'fa-cloud',
                '09d': 'fa-cloud-rain',
                '09n': 'fa-cloud-rain',
                '10d': 'fa-cloud-sun-rain',
                '10n': 'fa-cloud-moon-rain',
                '11d': 'fa-bolt',
                '11n': 'fa-bolt',
                '13d': 'fa-snowflake',
                '13n': 'fa-snowflake',
                '50d': 'fa-smog',
                '50n': 'fa-smog'
            };
            
            return iconMap[code] || 'fa-sun';
        }
        
        
        function mode(arr) {
            return arr.sort((a, b) =>
                arr.filter(v => v === a).length - arr.filter(v => v === b).length
            ).pop();
        }
        

        function addToRecentSearches(city) {
      
            recentSearches = recentSearches.filter(item => item !== city);
            
       
            recentSearches.unshift(city);
            
         
            if (recentSearches.length > 5) {
                recentSearches.pop();
            }
         
            localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
            
       
            updateRecentSearches();
        }
        
     
        function updateRecentSearches() {
            recentList.innerHTML = '';
            
            if (recentSearches.length === 0) {
                recentList.innerHTML = '<li>No recent searches</li>';
                return;
            }
            
            recentSearches.forEach(city => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <span>${city}</span>
                    <button class="remove-btn" data-city="${city}"><i class="fas fa-times"></i></button>
                `;
                
                li.addEventListener('click', (e) => {
                    if (!e.target.classList.contains('remove-btn') && !e.target.closest('.remove-btn')) {
                        if (city === 'Current Location') {
                            getLocationWeather();
                        } else {
                            getWeatherByCity(city);
                        }
                    }
                });
                
                const removeBtn = li.querySelector('.remove-btn');
                removeBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    removeFromRecentSearches(city);
                });
                
                recentList.appendChild(li);
            });
        }
        
      
        function removeFromRecentSearches(city) {
            recentSearches = recentSearches.filter(item => item !== city);
            localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
            updateRecentSearches();
        }
 
        function showLoading() {
            currentLoading.style.display = 'block';
            currentWeatherContent.style.display = 'none';
            forecastLoading.style.display = 'block';
            forecastContainer.style.display = 'none';
        }
        
        function hideLoading() {
            currentLoading.style.display = 'none';
            forecastLoading.style.display = 'none';
        }
        
        function showError(message) {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block';
        }
        
        function hideError() {
            errorMessage.style.display = 'none';
        }