import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Menu, X, Github, Linkedin, Mail, ExternalLink, Download, ChevronUp } from 'lucide-react';

const Portfolio3D = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<THREE.Scene>();
    const rendererRef = useRef<THREE.WebGLRenderer>();
    const cameraRef = useRef<THREE.PerspectiveCamera>();
    const meshesRef = useRef<THREE.Group[]>([]);
    const mouseRef = useRef({ x: 0, y: 0 });
    const scrollRef = useRef(0);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [currentSection, setCurrentSection] = useState('hero');
    const [showScrollTop, setShowScrollTop] = useState(false);

    // Projects data
    const projects = [
        {
            title: "Cyberpunk City Environment",
            category: "3D Environment",
            description: "Detailed cyberpunk cityscape with neon lighting and atmospheric effects for AAA game development.",
            image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=600&h=400&fit=crop",
            tags: ["Blender", "Unreal Engine", "Environment Design"]
        },
        {
            title: "Fantasy RPG Level Design",
            category: "Game Level",
            description: "Multi-layered dungeon complex with puzzle mechanics and dynamic lighting systems.",
            image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&h=400&fit=crop",
            tags: ["Unity", "Level Design", "Game Mechanics"]
        },
        {
            title: "Organic Creature Models",
            category: "3D Character",
            description: "High-poly creature designs with detailed texturing and rigging for animation.",
            image: "https://images.unsplash.com/photo-1614732414444-096040ec8c4d?w=600&h=400&fit=crop",
            tags: ["ZBrush", "Maya", "Character Design"]
        },
        {
            title: "Sci-Fi Weapon Collection",
            category: "3D Props",
            description: "Game-ready weapon assets with PBR materials and modular design system.",
            image: "https://images.unsplash.com/photo-1511593358241-7eea1f3c84e5?w=600&h=400&fit=crop",
            tags: ["Substance Painter", "3ds Max", "PBR Workflow"]
        }
    ];

    const skills = [
        { name: "3D Modeling", level: 95 },
        { name: "Level Design", level: 90 },
        { name: "Texturing", level: 85 },
        { name: "Lighting", level: 88 },
        { name: "Game Engines", level: 82 },
        { name: "Animation", level: 78 }
    ];

    // Initialize Three.js scene
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setClearColor(0x000000, 0);

        sceneRef.current = scene;
        rendererRef.current = renderer;
        cameraRef.current = camera;

        camera.position.z = 5;

        // Create organic floating shapes
        const geometries = [
            new THREE.IcosahedronGeometry(0.5, 1),
            new THREE.OctahedronGeometry(0.4),
            new THREE.TetrahedronGeometry(0.6),
            new THREE.DodecahedronGeometry(0.3)
        ];

        const material = new THREE.MeshPhongMaterial({
            color: 0x0ea5e9,
            transparent: true,
            opacity: 0.8,
            shininess: 100,
            wireframe: false
        });

        const wireframeMaterial = new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            wireframe: true,
            transparent: true,
            opacity: 0.3
        });

        // Create multiple organic shapes
        const localMeshes: THREE.Group[] = [];
        for (let i = 0; i < 8; i++) {
            const geometry = geometries[Math.floor(Math.random() * geometries.length)];
            const mesh = new THREE.Group();

            const solidMesh = new THREE.Mesh(geometry, material);
            const wireframeMesh = new THREE.Mesh(geometry, wireframeMaterial);

            mesh.add(solidMesh);
            mesh.add(wireframeMesh);

            mesh.position.x = (Math.random() - 0.5) * 10;
            mesh.position.y = (Math.random() - 0.5) * 10;
            mesh.position.z = (Math.random() - 0.5) * 5;

            mesh.userData = {
                originalX: mesh.position.x,
                originalY: mesh.position.y,
                originalZ: mesh.position.z,
                rotationSpeed: Math.random() * 0.02 + 0.005,
                floatSpeed: Math.random() * 0.01 + 0.005
            };

            scene.add(mesh);
            localMeshes.push(mesh);
            meshesRef.current.push(mesh);
        }

        // Add ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        scene.add(ambientLight);

        // Add directional light
        const directionalLight = new THREE.DirectionalLight(0x0ea5e9, 1);
        directionalLight.position.set(5, 5, 5);
        scene.add(directionalLight);

        // Add point light
        const pointLight = new THREE.PointLight(0xffffff, 0.8, 10);
        pointLight.position.set(-5, -5, 2);
        scene.add(pointLight);

        // Mouse movement handler
        const handleMouseMove = (event: MouseEvent) => {
            mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
        };

        // Scroll handler
        const handleScroll = () => {
            scrollRef.current = window.scrollY;

            // Show/hide scroll to top button
            setShowScrollTop(window.scrollY > 500);

            // Update current section based on scroll
            const sections = ['hero', 'about', 'projects', 'skills', 'contact'];
            const scrollPosition = window.scrollY + window.innerHeight / 2;

            for (let i = 0; i < sections.length; i++) {
                const element = document.getElementById(sections[i]);
                if (element) {
                    const rect = element.getBoundingClientRect();
                    const elementTop = rect.top + window.scrollY;
                    const elementBottom = elementTop + rect.height;

                    if (scrollPosition >= elementTop && scrollPosition <= elementBottom) {
                        setCurrentSection(sections[i]);
                        break;
                    }
                }
            }
        };

        // Resize handler
        const handleResize = () => {
            if (cameraRef.current && rendererRef.current) {
                cameraRef.current.aspect = window.innerWidth / window.innerHeight;
                cameraRef.current.updateProjectionMatrix();
                rendererRef.current.setSize(window.innerWidth, window.innerHeight);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('scroll', handleScroll);
        window.addEventListener('resize', handleResize);

        // Animation loop
        const animate = () => {
            requestAnimationFrame(animate);

            const time = Date.now() * 0.001;

            meshesRef.current.forEach((mesh, index) => {
                // Rotation animation
                mesh.rotation.x += mesh.userData.rotationSpeed;
                mesh.rotation.y += mesh.userData.rotationSpeed * 0.7;

                // Floating animation
                mesh.position.y = mesh.userData.originalY + Math.sin(time + index) * 0.5;
                mesh.position.x = mesh.userData.originalX + Math.cos(time + index * 0.5) * 0.3;

                // Mouse interaction
                const mouseInfluence = 0.1;
                mesh.position.x += mouseRef.current.x * mouseInfluence * (index % 2 === 0 ? 1 : -1);
                mesh.position.y += mouseRef.current.y * mouseInfluence * (index % 2 === 0 ? 1 : -1);

                // Scroll-based movement
                const scrollInfluence = scrollRef.current * 0.001;
                mesh.position.z = mesh.userData.originalZ + scrollInfluence * (index % 2 === 0 ? 1 : -1);
            });

            // Camera slight movement based on mouse
            if (cameraRef.current) {
                cameraRef.current.position.x = mouseRef.current.x * 0.1;
                cameraRef.current.position.y = mouseRef.current.y * 0.1;
                cameraRef.current.lookAt(0, 0, 0);
            }

            if (rendererRef.current && sceneRef.current && cameraRef.current) {
                rendererRef.current.render(sceneRef.current, cameraRef.current);
            }
        };

        animate();

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);

            // Cleanup Three.js
            localMeshes.forEach(mesh => {
                scene.remove(mesh);
            });
            renderer.dispose();
        };
    }, []);

    const scrollToSection = (sectionId: string) => {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
        setIsMenuOpen(false);
    };

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const ProjectCard = ({ project }: { project: typeof projects[0], index: number }) => (
        <Card className="group bg-white/5 backdrop-blur-xl border-white/10 hover:border-[#0ea5e9]/50 transition-all duration-500 overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-[#0ea5e9]/20 hover:scale-[1.02] transform">
            <div className="relative overflow-hidden">
                <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                    <Button variant="outline" size="sm" className="border-[#0ea5e9] text-[#0ea5e9] hover:bg-[#0ea5e9] hover:text-white bg-white/10 backdrop-blur-lg transition-all duration-300 hover:scale-105">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Project
                    </Button>
                </div>
            </div>
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[#0ea5e9] text-sm font-semibold bg-[#0ea5e9]/10 px-2 py-1 rounded-full">{project.category}</span>
                </div>
                <h3 className="text-white font-semibold text-lg mb-3">{project.title}</h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-3">{project.description}</p>
                <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag, i) => (
                        <span key={i} className="px-3 py-1 bg-white/10 backdrop-blur-sm text-gray-200 text-xs rounded-full border border-white/20 hover:bg-white/20 transition-colors duration-200">
                            {tag}
                        </span>
                    ))}
                </div>
            </CardContent>
        </Card>
    );

    const SkillBar = ({ skill }: { skill: typeof skills[0] }) => {
        const [isVisible, setIsVisible] = useState(false);
        const skillRef = useRef<HTMLDivElement>(null);

        useEffect(() => {
            const observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                    }
                },
                { threshold: 0.5 }
            );

            if (skillRef.current) {
                observer.observe(skillRef.current);
            }

            return () => observer.disconnect();
        }, []);

        return (
            <div className="mb-6" ref={skillRef}>
                <div className="flex justify-between items-center mb-2">
                    <span className="text-white font-medium">{skill.name}</span>
                    <span className="text-transparent bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] bg-clip-text font-bold">{skill.level}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                    <div
                        className="bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] h-2 rounded-full transition-all duration-2000 ease-out shadow-lg"
                        style={{
                            width: isVisible ? `${skill.level}%` : '0%',
                            transition: 'width 2s ease-out'
                        }}
                    ></div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white overflow-x-hidden">
            {/* 3D Canvas Background */}
            <canvas
                ref={canvasRef}
                className="fixed inset-0 z-0 pointer-events-none"
                style={{ background: 'transparent' }}
            />

            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-black/70 backdrop-blur-lg border-b border-white/10 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="text-2xl font-bold text-white tracking-tight">
                            Renu<span className="text-[#0ea5e9] drop-shadow-lg">.</span>
                        </div>

                        {/* Desktop Menu */}
                        <div className="hidden md:flex items-center space-x-8">
                            {['Home', 'About', 'Projects', 'Skills', 'Contact'].map((item) => (
                                <button
                                    key={item}
                                    onClick={() => scrollToSection(item.toLowerCase() === 'home' ? 'hero' : item.toLowerCase())}
                                    className={`text-sm font-medium transition-all duration-300 hover:text-[#0ea5e9] hover:scale-105 ${currentSection === (item.toLowerCase() === 'home' ? 'hero' : item.toLowerCase())
                                        ? 'text-[#0ea5e9] font-semibold' : 'text-gray-300'
                                        }`}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>

                        {/* Mobile Menu Button */}
                        <button
                            className="md:hidden text-white"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            {isMenuOpen ? <X /> : <Menu />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden bg-black/90 backdrop-blur-xl border-t border-white/10">
                        <div className="px-4 pt-2 pb-4 space-y-2">
                            {['Home', 'About', 'Projects', 'Skills', 'Contact'].map((item) => (
                                <button
                                    key={item}
                                    onClick={() => scrollToSection(item.toLowerCase() === 'home' ? 'hero' : item.toLowerCase())}
                                    className="block w-full text-left px-2 py-3 text-gray-300 hover:text-[#0ea5e9] hover:bg-white/5 rounded-md transition-all duration-200"
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section id="hero" className="relative min-h-screen flex items-center justify-center px-4">
                <div className="text-center z-10 max-w-4xl mx-auto">
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                        <span className="block text-white">Renu Prajapat</span>
                        <span className="block text-transparent bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] bg-clip-text text-3xl md:text-4xl font-light mt-4">
                            3D Designer & Game Developer
                        </span>
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
                        Crafting immersive 3D worlds and innovative game experiences through cutting-edge design and technical artistry.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button
                            onClick={() => scrollToSection('projects')}
                            className="bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] hover:from-[#0284c7] hover:to-[#0ea5e9] text-white hover:text-white px-8 py-3 text-lg font-medium transition-all duration-300 hover:shadow-xl hover:shadow-[#0ea5e9]/30 hover:scale-105 transform"
                        >
                            View My Work
                        </Button>
                        <Button
                            variant="outline"
                            className="border-[#0ea5e9]/60 text-[#0ea5e9] hover:bg-[#0ea5e9] hover:text-white bg-white/5 backdrop-blur-sm px-8 py-3 text-lg font-medium transition-all duration-300 hover:shadow-xl hover:shadow-[#0ea5e9]/30 hover:scale-105 transform"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Download CV
                        </Button>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section id="about" className="relative py-32 px-4">
                <div className="max-w-6xl mx-auto z-10 relative">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">About Me</h2>
                        <div className="w-20 h-1 bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] mx-auto rounded-full shadow-lg"></div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <p className="text-lg text-gray-300 leading-relaxed">
                                I'm a passionate 3D model designer and game level designer with over 5 years of experience
                                creating immersive digital environments and compelling interactive experiences.
                            </p>
                            <p className="text-lg text-gray-300 leading-relaxed">
                                My expertise spans across various aspects of 3D design, from detailed character modeling
                                to complex environment creation, always focusing on delivering exceptional visual quality
                                and optimal performance for modern gaming platforms.
                            </p>
                            <div className="grid grid-cols-2 gap-6 mt-8">
                                <div className="text-center group">
                                    <div className="text-3xl font-bold text-transparent bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] bg-clip-text mb-2 group-hover:scale-110 transition-transform duration-300">50+</div>
                                    <div className="text-gray-300 font-medium">Projects Completed</div>
                                </div>
                                <div className="text-center group">
                                    <div className="text-3xl font-bold text-transparent bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] bg-clip-text mb-2 group-hover:scale-110 transition-transform duration-300">5+</div>
                                    <div className="text-gray-300 font-medium">Years Experience</div>
                                </div>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="bg-white/5 backdrop-blur-xl p-8 rounded-2xl border border-white/10 shadow-2xl">
                                <h3 className="text-2xl font-semibold text-white mb-6">What I Do</h3>
                                <div className="space-y-4">
                                    {[
                                        "3D Environment Design",
                                        "Character Modeling & Rigging",
                                        "Level Design & Game Mechanics",
                                        "Texture & Material Creation",
                                        "Lighting & Atmosphere Design",
                                        "Game Asset Optimization"
                                    ].map((service, index) => (
                                        <div key={index} className="flex items-center space-x-3">
                                            <div className="w-2 h-2 bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] rounded-full shadow-sm"></div>
                                            <span className="text-gray-300">{service}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Projects Section */}
            <section id="projects" className="relative py-32 px-4 bg-gradient-to-b from-transparent to-black/20">
                <div className="max-w-7xl mx-auto z-10 relative">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Featured Projects</h2>
                        <div className="w-20 h-1 bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] mx-auto rounded-full shadow-lg mb-6"></div>
                        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                            A showcase of my latest 3D design work and game development projects
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 xl:grid-cols-2 gap-8">
                        {projects.map((project, index) => (
                            <ProjectCard key={index} project={project} index={index} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Skills Section */}
            <section id="skills" className="relative py-32 px-4">
                <div className="max-w-6xl mx-auto z-10 relative">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Skills & Expertise</h2>
                        <div className="w-20 h-1 bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] mx-auto rounded-full shadow-lg mb-6"></div>
                        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                            Technical skills and creative expertise I bring to every project
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12">
                        <div>
                            <h3 className="text-2xl font-semibold text-white mb-8">Technical Proficiency</h3>
                            {skills.map((skill, index) => (
                                <SkillBar key={index} skill={skill} />
                            ))}
                        </div>

                        <div>
                            <h3 className="text-2xl font-semibold text-white mb-8">Tools & Software</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    "Blender", "Maya", "3ds Max", "ZBrush",
                                    "Unity", "Unreal Engine", "Substance Suite", "Photoshop"
                                ].map((tool, index) => (
                                    <div
                                        key={index}
                                        className="group relative bg-white/5 backdrop-blur-xl p-4 rounded-xl border border-white/10 text-center overflow-hidden transition-all duration-300 hover:border-[#0ea5e9]/50 hover:shadow-xl hover:shadow-[#0ea5e9]/20 hover:scale-105 cursor-pointer"
                                    >
                                        {/* Glass shine effect */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"></div>

                                        <span className="relative text-white font-medium group-hover:text-[#0ea5e9] transition-colors duration-300">
                                            {tool}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="relative py-32 px-4 bg-gradient-to-b from-transparent to-black/20">
                <div className="max-w-4xl mx-auto z-10 relative text-center">
                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Let's Work Together</h2>
                    <div className="w-20 h-1 bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] mx-auto rounded-full shadow-lg mb-8"></div>
                    <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
                        Ready to bring your 3D vision to life? Let's discuss your next project and create something amazing together.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                        <Button className="bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] hover:from-[#0284c7] hover:to-[#0ea5e9] text-white hover:text-white px-8 py-3 text-lg font-medium transition-all duration-300 hover:shadow-xl hover:shadow-[#0ea5e9]/30 hover:scale-105 transform">
                            <Mail className="w-4 h-4 mr-2" />
                            Get In Touch
                        </Button>
                        <Button variant="outline" className="border-[#0ea5e9]/60 text-[#0ea5e9] hover:bg-[#0ea5e9] hover:text-white bg-white/5 backdrop-blur-sm px-8 py-3 text-lg font-medium transition-all duration-300 hover:shadow-xl hover:shadow-[#0ea5e9]/30 hover:scale-105 transform">
                            <Download className="w-4 h-4 mr-2" />
                            Download Portfolio
                        </Button>
                    </div>

                    <div className="flex justify-center space-x-6">
                        <a href="#" className="text-gray-400 hover:text-[#0ea5e9] transition-all duration-200 hover:scale-110 transform">
                            <Github className="w-6 h-6" />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-[#0ea5e9] transition-all duration-200 hover:scale-110 transform">
                            <Linkedin className="w-6 h-6" />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-[#0ea5e9] transition-all duration-200 hover:scale-110 transform">
                            <Mail className="w-6 h-6" />
                        </a>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative py-8 px-4 border-t border-white/10 bg-black/20">
                <div className="max-w-7xl mx-auto text-center">
                    <p className="text-gray-500">
                        © 2024 Renu Prajapat. All rights reserved. Crafted with passion and Three.js
                    </p>
                </div>
            </footer>

            {/* Scroll to Top Button */}
            <button
                onClick={scrollToTop}
                className={`fixed bottom-8 right-8 z-50 bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] hover:from-[#0284c7] hover:to-[#0ea5e9] text-white p-3 rounded-full shadow-xl transition-all duration-500 transform hover:scale-110 hover:shadow-2xl hover:shadow-[#0ea5e9]/40 backdrop-blur-sm ${showScrollTop
                    ? 'translate-y-0 opacity-100 rotate-0'
                    : 'translate-y-16 opacity-0 rotate-180'
                    }`}
                style={{
                    background: showScrollTop
                        ? 'linear-gradient(135deg, #0ea5e9, #38bdf8)'
                        : 'linear-gradient(135deg, #0ea5e9, #38bdf8)'
                }}
            >
                <ChevronUp
                    className={`w-5 h-5 transition-transform duration-300 ${showScrollTop ? 'animate-bounce' : ''
                        }`}
                />
            </button>
        </div>
    );
};

export default Portfolio3D;