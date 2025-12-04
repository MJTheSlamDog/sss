// Planet data with realistic proportions (but scaled for visibility)
const planetData = [
    { 
        name: 'Mercury', 
        radius: 0.38, 
        distance: 5, 
        color: 0xC0C0C0, 
        speed: 4.74,
        tilt: 0.03,
        textureUrl: 'texture/2k_mercury.jpg'
    },
    { 
        name: 'Venus', 
        radius: 0.95, 
        distance: 7.5, 
        color: 0xE39E1C, 
        speed: 3.50,
        tilt: 3.09,
        textureUrl: 'texture/2k_venus_atmosphere.jpg'
    },
    { 
        name: 'Earth', 
        radius: 1, 
        distance: 10, 
        color: 0x6B93D6, 
        speed: 2.98,
        tilt: 23.44,
        textureUrl: 'texture/2k_earth_daymap.jpg'
    },
    { 
        name: 'Mars', 
        radius: 0.53, 
        distance: 15, 
        color: 0xC1440E, 
        speed: 2.41,
        tilt: 25.19,
        textureUrl: 'texture/2k_mars.jpg'
    },
    { 
        name: 'Jupiter', 
        radius: 11.21 * 0.3, // Scaled down for visibility
        distance: 22, 
        color: 0xD8CA9D, 
        speed: 1.31,
        tilt: 3.13,
        textureUrl: 'texture/2k_jupiter.jpg'
    },
    { 
        name: 'Saturn', 
        radius: 9.45 * 0.25, // Scaled down for visibility
        distance: 28, 
        color: 0xEAD6B8, 
        speed: 0.97,
        tilt: 26.73,
        textureUrl: 'texture/2k_saturn.jpg',
        hasRings: true
    },
    { 
        name: 'Uranus', 
        radius: 4.01 * 0.35, // Scaled down for visibility
        distance: 34, 
        color: 0xAFDBF5, 
        speed: 0.68,
        tilt: 97.77,
        textureUrl: 'texture/2k_uranus.jpg'
    },
    { 
        name: 'Neptune', 
        radius: 3.88 * 0.35, // Scaled down for visibility
        distance: 40, 
        color: 0x5B5DDF, 
        speed: 0.54,
        tilt: 28.32,
        textureUrl: 'texture/2k_neptune.jpg'
    }
];

// Scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// Orbit controls
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.rotateSpeed = 0.5;
camera.position.set(0, 20, 50);
controls.update();

// Lighting
const ambientLight = new THREE.AmbientLight(0x333333);
scene.add(ambientLight);

// Sun (point light source)
const sunLight = new THREE.PointLight(0xffffff, 2, 300, 0.5);
scene.add(sunLight);

// Create sun
const sunGeometry = new THREE.SphereGeometry(3, 32, 32);
const sunTextureLoader = new THREE.TextureLoader();
const sunTexture = sunTextureLoader.load('texture/2k_sun.jpg');
const sunMaterial = new THREE.MeshBasicMaterial({ 
    map: sunTexture,
    emissive: 0xffff00,
    emissiveIntensity: 0.5
});
const sun = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sun);

// Load textures and create planets
const textureLoader = new THREE.TextureLoader();
const planets = [];
const planetMeshes = [];
const planetLabels = [];

planetData.forEach((planet, index) => {
    // Create orbit
    const orbitGeometry = new THREE.RingGeometry(planet.distance, planet.distance + 0.05, 128);
    const orbitMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffffff, 
        side: THREE.DoubleSide,
        opacity: 0.15,
        transparent: true 
    });
    const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbit.rotation.x = Math.PI / 2;
    scene.add(orbit);
    
    // Create planet
    const geometry = new THREE.SphereGeometry(planet.radius, 32, 32);
    let material;
    
    // Use texture if available, otherwise use color
    if (planet.textureUrl) {
        const texture = textureLoader.load(planet.textureUrl);
        material = new THREE.MeshStandardMaterial({ 
            map: texture,
            metalness: 0,
            roughness: 0.8
        });
    } else {
        material = new THREE.MeshStandardMaterial({ 
            color: planet.color,
            metalness: 0,
            roughness: 0.8
        });
    }
    
    const mesh = new THREE.Mesh(geometry, material);
    
    // Apply tilt to planet's axis
    mesh.rotation.x = (planet.tilt || 0) * Math.PI / 180;
    
    // Add Saturn's rings if applicable
    let rings = null;
    if (planet.hasRings) {
        const ringGeometry = new THREE.RingGeometry(planet.radius + 0.5, planet.radius + 2, 32);
        const ringTexture = textureLoader.load('texture/2k_saturn_ring_alpha.png');
        const ringMaterial = new THREE.MeshBasicMaterial({ 
            map: ringTexture,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9
        });
        rings = new THREE.Mesh(ringGeometry, ringMaterial);
        rings.rotation.x = Math.PI / 2;
        mesh.add(rings);
    }
    
    scene.add(mesh);
    planetMeshes.push(mesh);
    
    // Initialize planet at random position in orbit
    const initialAngle = Math.random() * Math.PI * 2;
    
    planets.push({
        mesh,
        distance: planet.distance,
        speed: planet.speed / 10, // Adjust to make animation smoother
        angle: initialAngle,
        originalSpeed: planet.speed / 10,
        rings
    });
    
    // Create label for the planet
    const label = document.createElement('div');
    label.className = 'planet-label';
    label.textContent = planet.name;
    document.getElementById('labels-container').appendChild(label);
    planetLabels.push(label);
});

// Create stars background
function createStars() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xFFFFFF,
        size: 0.15,
        sizeAttenuation: false
    });
    
    const starsVertices = [];
    for (let i = 0; i < 10000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starsVertices.push(x, y, z);
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
    return stars;
}

const stars = createStars();

// Animation control variables
let animationPaused = false;
const clock = new THREE.Clock();

// Create speed controls for each planet
function createPlanetControls() {
    const controlsContainer = document.getElementById('planet-controls');
    controlsContainer.innerHTML = '';
    
    planetData.forEach((planet, index) => {
        const controlItem = document.createElement('div');
        controlItem.className = 'control-item';
        
        const nameLabel = document.createElement('label');
        nameLabel.textContent = planet.name;
        
        const speedLabel = document.createElement('label');
        speedLabel.textContent = `Speed: ${planet.speed.toFixed(2)}`;
        speedLabel.className = 'speed-value';
        
        const speedSlider = document.createElement('input');
        speedSlider.type = 'range';
        speedSlider.min = '0';
        speedSlider.max = '10';
        speedSlider.step = '0.1';
        speedSlider.value = planet.speed;
        
        speedSlider.addEventListener('input', (e) => {
            const newSpeed = parseFloat(e.target.value) / 10;
            planets[index].speed = newSpeed;
            speedLabel.textContent = `Speed: ${(newSpeed * 10).toFixed(2)}`;
        });
        
        controlItem.appendChild(nameLabel);
        controlItem.appendChild(speedLabel);
        controlItem.appendChild(speedSlider);
        controlsContainer.appendChild(controlItem);
    });
}

createPlanetControls();

// Handle control panel toggle
const toggleControlsBtn = document.getElementById('toggle-controls');
const controlsContainer = document.getElementById('controls-container');

toggleControlsBtn.addEventListener('click', () => {
    if (controlsContainer.style.display === 'none') {
        controlsContainer.style.display = 'block';
        toggleControlsBtn.textContent = 'Hide Controls';
    } else {
        controlsContainer.style.display = 'none';
        toggleControlsBtn.textContent = 'Show Controls';
    }
});

// Handle pause button
const pauseButton = document.getElementById('pause-button');
pauseButton.addEventListener('click', () => {
    animationPaused = !animationPaused;
    pauseButton.textContent = animationPaused ? 'Resume' : 'Pause';
});

// Handle theme toggle
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    themeToggle.textContent = document.body.classList.contains('light-mode') ? 'Dark Mode' : 'Light Mode';
});

// Handle camera distance
const cameraDistanceSlider = document.getElementById('camera-distance');
cameraDistanceSlider.addEventListener('input', (e) => {
    const distance = parseFloat(e.target.value);
    const cameraDirection = camera.position.clone().normalize();
    camera.position.copy(cameraDirection.multiplyScalar(distance));
});

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Update planet labels
function updatePlanetLabels() {
    planetMeshes.forEach((mesh, index) => {
        const screenPosition = mesh.position.clone();
        screenPosition.project(camera);
        
        if (screenPosition.z < 1) { // Only show if in front of camera
            const x = (screenPosition.x * 0.5 + 0.5) * window.innerWidth;
            const y = (screenPosition.y * -0.5 + 0.5) * window.innerHeight;
            
            planetLabels[index].style.transform = `translate(${x}px, ${y}px)`;
        }
    });
}

// Raycaster for planet hover detection
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('mousemove', (event) => {
    // Calculate mouse position in normalized device coordinates
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Update orbit controls
    controls.update();
    
    if (!animationPaused) {
        const delta = clock.getDelta();
        
        // Update planet positions
        planets.forEach((planet, index) => {
            planet.angle += delta * planet.speed;
            
            // Calculate position on orbital path
            planet.mesh.position.x = Math.cos(planet.angle) * planet.distance;
            planet.mesh.position.z = Math.sin(planet.angle) * planet.distance;
            
            // Planet self-rotation
            planet.mesh.rotation.y += delta * 0.5;
            
            // Update Saturn's rings orientation if present
            if (planet.rings) {
                planet.rings.rotation.z = 0; // Keep rings flat relative to global plane
            }
        });
        
        // Slowly rotate the sun
        sun.rotation.y += delta * 0.1;
    }
    
    // Update planet labels
    updatePlanetLabels();
    
    // Handle hover effects
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(planetMeshes);
    
    // Reset all labels to invisible
    planetLabels.forEach(label => {
        label.classList.remove('visible');
    });
    
    // Make the hovered planet's label visible
    if (intersects.length > 0) {
        const hoveredPlanet = intersects[0].object;
        const index = planetMeshes.indexOf(hoveredPlanet);
        if (index !== -1) {
            planetLabels[index].classList.add('visible');
        }
    }
    
    renderer.render(scene, camera);
}

// Start the animation
animate();

// Handle mobile touch events for planet information
renderer.domElement.addEventListener('touchstart', (event) => {
    // Convert touch to mouse position
    const touch = event.touches[0];
    mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
    
    // Handle raycasting
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(planetMeshes);
    
    // Reset all labels
    planetLabels.forEach(label => {
        label.classList.remove('visible');
    });
    
    // Show touched planet label
    if (intersects.length > 0) {
        const touchedPlanet = intersects[0].object;
        const index = planetMeshes.indexOf(touchedPlanet);
        if (index !== -1) {
            planetLabels[index].classList.add('visible');
            
            // Keep the label visible for a short time
            setTimeout(() => {
                planetLabels[index].classList.remove('visible');
            }, 2000);
        }
    }
});

// Create a simple loading indicator
function createLoadingIndicator() {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loading';
    loadingDiv.style.position = 'fixed';
    loadingDiv.style.top = '0';
    loadingDiv.style.left = '0';
    loadingDiv.style.width = '100%';
    loadingDiv.style.height = '100%';
    loadingDiv.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    loadingDiv.style.display = 'flex';
    loadingDiv.style.justifyContent = 'center';
    loadingDiv.style.alignItems = 'center';
    loadingDiv.style.color = 'white';
    loadingDiv.style.fontSize = '24px';
    loadingDiv.style.zIndex = '1000';
    loadingDiv.textContent = 'Loading Solar System...';
    document.body.appendChild(loadingDiv);
    
    return loadingDiv;
}

// Handle loading of textures
const loadingIndicator = createLoadingIndicator();

// Remove loading indicator when all textures are loaded
window.addEventListener('load', () => {
    setTimeout(() => {
        loadingIndicator.style.opacity = '0';
        loadingIndicator.style.transition = 'opacity 1s ease';
        
        setTimeout(() => {
            loadingIndicator.remove();
        }, 1000);
    }, 1000);
});

// Double-click to focus on a planet
renderer.domElement.addEventListener('dblclick', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(planetMeshes);
    
    if (intersects.length > 0) {
        const selectedPlanet = intersects[0].object;
        const targetPosition = selectedPlanet.position.clone();
        
        // Create an animation to move the camera
        const startPosition = camera.position.clone();
        const distance = 5 + selectedPlanet.geometry.parameters.radius * 2;
        const endPosition = targetPosition.clone().add(
            new THREE.Vector3(distance, distance/2, distance)
        );
        
        let animationProgress = 0;
        
        function animateCamera() {
            if (animationProgress < 1) {
                animationProgress += 0.02;
                
                // Use an ease-out function for smoother motion
                const ease = 1 - Math.pow(1 - animationProgress, 3);
                
                camera.position.lerpVectors(startPosition, endPosition, ease);
                controls.target.lerpVectors(new THREE.Vector3(0, 0, 0), targetPosition, ease);
                controls.update();
                
                requestAnimationFrame(animateCamera);
            }
        }
        
        animateCamera();
    }
});

// Add keyboard controls
document.addEventListener('keydown', (event) => {
    switch(event.key) {
        case ' ': // Space bar to toggle pause
            animationPaused = !animationPaused;
            pauseButton.textContent = animationPaused ? 'Resume' : 'Pause';
            break;
        case 'r': // Reset camera
            camera.position.set(0, 20, 50);
            controls.target.set(0, 0, 0);
            controls.update();
            break;
        case 't': // Toggle theme
            document.body.classList.toggle('light-mode');
            themeToggle.textContent = document.body.classList.contains('light-mode') ? 'Dark Mode' : 'Light Mode';
            break;
    }
});

// Add info modal
function createInfoModal() {
    const modal = document.createElement('div');
    modal.id = 'info-modal';
    modal.style.display = 'none';
    modal.style.position = 'fixed';
    modal.style.top = '50%';
    modal.style.left = '50%';
    modal.style.transform = 'translate(-50%, -50%)';
    modal.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
    modal.style.padding = '20px';
    modal.style.borderRadius = '10px';
    modal.style.zIndex = '1000';
    modal.style.maxWidth = '80%';
    modal.style.maxHeight = '80%';
    modal.style.overflow = 'auto';
    modal.style.color = 'white';
    
    const closeButton = document.createElement('button');
    closeButton.textContent = 'X';
    closeButton.style.position = 'absolute';
    closeButton.style.top = '10px';
    closeButton.style.right = '10px';
    closeButton.style.background = 'none';
    closeButton.style.border = 'none';
    closeButton.style.color = 'white';
    closeButton.style.fontSize = '20px';
    closeButton.style.cursor = 'pointer';
    
    const content = document.createElement('div');
    content.innerHTML = `
        <h2>Solar System Simulation Controls</h2>
        <p>
            <strong>Mouse Controls:</strong><br>
            - Left click & drag to rotate view<br>
            - Right click & drag to pan<br>
            - Scroll to zoom in/out<br>
            - Hover over planets to see names<br>
            - Double-click a planet to focus on it
        </p>
        <p>
            <strong>Keyboard Shortcuts:</strong><br>
            - Space: Pause/Resume animation<br>
            - R: Reset camera view<br>
            - T: Toggle light/dark theme
        </p>
        <p>
            Use the control panel to adjust individual planet speeds and camera distance.
        </p>
    `;
    
    modal.appendChild(closeButton);
    modal.appendChild(content);
    document.body.appendChild(modal);
    
    // Add help button
    const helpButton = document.createElement('button');
    helpButton.textContent = '?';
    helpButton.style.position = 'fixed';
    helpButton.style.bottom = '20px';
    helpButton.style.left = '20px';
    helpButton.style.width = '40px';
    helpButton.style.height = '40px';
    helpButton.style.borderRadius = '50%';
    helpButton.style.fontSize = '20px';
    helpButton.style.cursor = 'pointer';
    helpButton.style.zIndex = '100';
    document.body.appendChild(helpButton);
    
    helpButton.addEventListener('click', () => {
        modal.style.display = 'block';
    });
    
    closeButton.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

createInfoModal();