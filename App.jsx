import React, { useState, useEffect, useReducer } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { getFirestore, doc, getDoc, addDoc, setDoc, updateDoc, deleteDoc, onSnapshot, collection, query, where, getDocs } from 'firebase/firestore';

// Reducer for form state management
const formReducer = (state, action) => {
    switch (action.type) {
        case 'UPDATE_FIELD':
            return { ...state, [action.field]: action.value };
        case 'SET_STATUS':
            return { ...state, status: action.status };
        case 'RESET_FORM':
            return { name: '', email: '', message: '', status: 'idle' };
        default:
            return state;
    }
};

// Data array for products
const products = [
    {
        category: 'Whole Spices',
        items: [
            { name: 'Coriander Seeds', description: 'Our premium quality coriander seeds are carefully selected for their rich, citrusy flavor and fragrant aroma. They are perfect for grinding into powder or using whole in a variety of curries, marinades, and spice blends.', specifications: 'Origin: India | Purity: 99% | Packaging: 25kg bags', image: 'https://placehold.co/600x400/8d6e63/ffffff?text=Coriander+Seeds' },
            { name: 'Cumin Seeds', description: 'Aromatic and earthy, our cumin seeds are a staple in global cuisine. They are known for their strong, distinctive flavor that enhances soups, stews, and roasted vegetables. We ensure a consistent, high-quality product for our partners.', specifications: 'Origin: India | Purity: 98% | Packaging: 20kg bags', image: 'https://placehold.co/600x400/8d6e63/ffffff?text=Cumin+Seeds' },
            { name: 'Fenugreek Seeds', description: 'Bitter yet nutty, our fenugreek seeds are ideal for traditional Indian and Middle Eastern dishes. They can be used as a spice or sprouted for culinary and medicinal applications. We guarantee a clean, pure product.', specifications: 'Origin: India | Purity: 97% | Packaging: 25kg bags', image: 'https://placehold.co/600x400/8d6e63/ffffff?text=Fenugreek+Seeds' },
        ],
    },
    {
        category: 'Food Grains & Cereals',
        items: [
            { name: 'Fox Nuts (Makhana)', description: 'Nutrient-rich, premium fox nuts sourced for global markets. They are a healthy, gluten-free snack with a light, crunchy texture, perfect for health-conscious consumers.', specifications: 'Origin: India | Rich in Protein & Fiber | Packaging: Various', image: 'https://placehold.co/600x400/9e9e9e/ffffff?text=Fox+Nuts' },
            { name: 'Yellow Moong Dal', description: 'Our high-quality polished and unpolished yellow moong dal is a versatile staple, easy to cook and digest. It is a key ingredient in many vegetarian dishes, providing essential protein and nutrients.', specifications: 'Origin: India | Grade A Quality | Packaging: 50kg bags', image: 'https://placehold.co/600x400/9e9e9e/ffffff?text=Moong+Dal' },
            { name: 'Wheat Seeds', description: 'Wholesome wheat seeds for flour and other uses. Our wheat is carefully grown and harvested to ensure high protein content and superior quality for baking and cooking.', specifications: 'Origin: India | Protein: 12% | Packaging: 50kg bags', image: 'https://placehold.co/600x400/9e9e9e/ffffff?text=Wheat+Seeds' },
        ],
    },
    {
        category: 'Fresh Vegetables',
        items: [
            { name: 'Red Nashik Onion', description: 'Finest quality red onions from the Nashik region of India. They are known for their pungent flavor and vibrant color, making them a key ingredient in cuisines worldwide. We export them fresh and in bulk.', specifications: 'Origin: Nashik, India | Size: 50-70mm | Packaging: Mesh bags', image: 'https://placehold.co/600x400/f87171/ffffff?text=Red+Onion' },
            { name: 'Fresh Tender Coconut', description: 'Hydrating and delicious fresh coconuts. These tender coconuts are known for their sweet water and soft flesh, offering a refreshing and healthy beverage. We ensure they are harvested at the perfect stage for optimal taste.', specifications: 'Origin: India | Grade A Quality | Packaging: Loose', image: 'https://placehold.co/600x400/f87171/ffffff?text=Coconut' },
            { name: 'Lemon', description: 'Fresh, juicy lemons for various culinary applications. Sourced from the best farms, our lemons are a rich source of Vitamin C and add a tangy flavor to any dish.', specifications: 'Origin: India | Color: Yellow/Green | Packaging: 10kg boxes', image: 'https://placehold.co/600x400/f87171/ffffff?text=Lemon' },
        ],
    },
    {
        category: 'Other Products',
        items: [
            { name: 'Sandstone', description: 'High-quality sandstone for construction and landscaping. Our sandstone is durable, beautiful, and available in a variety of finishes, perfect for paving, wall cladding, and more.', specifications: 'Origin: India | Finish: Natural, Honed | Packaging: Crates', image: 'https://placehold.co/600x400/7d7d7d/ffffff?text=Sandstone' },
        ],
    },
];

const galleryImages = [
    'https://placehold.co/1000x600/7d7d7d/ffffff?text=Warehouse',
    'https://placehold.co/1000x600/6a6a6a/ffffff?text=Product+Packaging',
    'https://placehold.co/1000x600/8d6e63/ffffff?text=Team+Meeting',
    'https://placehold.co/1000x600/9e9e9e/ffffff?text=Shipping+Process',
    'https://placehold.co/1000x600/f87171/ffffff?text=Onion+Harvest',
    'https://placehold.co/1000x600/6b7280/ffffff?text=Cargo+Ship',
];

const clientLogos = [
    'https://placehold.co/200x100/e5e7eb/7d7d7d?text=Client+A',
    'https://placehold.co/200x100/e5e7eb/7d7d7d?text=Client+B',
    'https://placehold.co/200x100/e5e7eb/7d7d7d?text=Client+C',
    'https://placehold.co/200x100/e5e7eb/7d7d7d?text=Client+D',
    'https://placehold.co/200x100/e5e7eb/7d7d7d?text=Client+E',
];

const ProductCard = ({ product, onClick }) => (
    <button onClick={onClick} className="text-left w-full h-full bg-gray-100 rounded-xl shadow-lg overflow-hidden transition duration-300 ease-in-out transform hover:-translate-y-2 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-red-800">
        <img src={product.image} alt={product.name} className="w-full h-48 object-cover"/>
        <div className="p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h3>
            <p className="text-gray-600 text-sm">{product.description}</p>
        </div>
    </button>
);

const ProductsPage = ({ onProductSelect }) => (
    <div className="container mx-auto px-4 py-16">
        <h2 className="text-4xl md:text-5xl font-extrabold text-center text-gray-900 mb-12">Our Products</h2>
        {products.map((category, index) => (
            <div key={index} className="mb-12">
                <h3 className="text-3xl font-bold text-gray-800 mb-6 border-b-2 border-red-800 pb-2">{category.category}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {category.items.map((item, itemIndex) => (
                        <ProductCard key={itemIndex} product={item} onClick={() => onProductSelect(item)} />
                    ))}
                </div>
            </div>
        ))}
    </div>
);

const ProductDetailPage = ({ product, onBackClick }) => (
    <div className="container mx-auto px-4 py-16">
        <div className="flex items-center mb-8">
            <button onClick={onBackClick} className="flex items-center text-gray-600 hover:text-red-800 transition duration-300 mr-4">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
                </svg>
                <span className="font-semibold">Back to Products</span>
            </button>
        </div>
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden md:flex md:space-x-8 p-8">
            <div className="md:w-1/2">
                <img src={product.image} alt={product.name} className="w-full h-auto rounded-lg shadow-lg mb-6 md:mb-0"/>
            </div>
            <div className="md:w-1/2 flex flex-col justify-center">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{product.name}</h2>
                <p className="text-lg text-gray-700 mb-6">{product.description}</p>
                <div className="bg-gray-100 rounded-lg p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Product Specifications</h3>
                    <p className="text-gray-600">{product.specifications}</p>
                </div>
                <div className="mt-8">
                    <button onClick={() => window.location.href = '#contact'} className="btn-primary w-full bg-red-800 text-white font-semibold py-4 px-8 rounded-full shadow-lg transition duration-300 ease-in-out hover:bg-red-700">
                        Get a Quote for this Product
                    </button>
                </div>
            </div>
        </div>
    </div>
);

const AboutPage = () => (
    <div className="container mx-auto px-4 py-16">
        <h2 className="text-4xl md:text-5xl font-extrabold text-center text-gray-900 mb-12">About Us</h2>
        <div className="bg-white rounded-xl shadow-2xl p-8 mb-12">
            <h3 className="text-3xl font-bold text-gray-800 mb-4">Our Story</h3>
            <p className="text-lg text-gray-700 mb-6">
                Founded by partners Ojas Tiwari and Gagan Yadav, Ogan Overseas was born from a shared vision to connect the richness of Indian agriculture and craftsmanship with the global marketplace. With a deep-rooted belief in integrity and quality, we set out to build a reputation as a trusted and professional name in international trade. Over the years, we have grown by focusing on our commitment to our clients and our partners, ensuring every transaction is seamless and every product exceeds expectations.
            </p>
        </div>

        <div className="bg-white rounded-xl shadow-2xl p-8 mb-12">
            <h3 className="text-3xl font-bold text-gray-800 mb-4">Our Leadership</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="text-center">
                    <img src="https://placehold.co/400x400/94a3b8/ffffff?text=Ojas+Tiwari" alt="Ojas Tiwari" className="w-48 h-48 rounded-full mx-auto mb-4 object-cover shadow-lg"/>
                    <h4 className="text-xl font-bold text-gray-900">Ojas Tiwari</h4>
                    <p className="text-gray-600">Co-Founder & Partner</p>
                </div>
                <div className="text-center">
                    <img src="https://placehold.co/400x400/94a3b8/ffffff?text=Gagan+Yadav" alt="Gagan Yadav" className="w-48 h-48 rounded-full mx-auto mb-4 object-cover shadow-lg"/>
                    <h4 className="text-xl font-bold text-gray-900">Gagan Yadav</h4>
                    <p className="text-gray-600">Co-Founder & Partner</p>
                </div>
            </div>
            <p className="text-center text-gray-700 mt-6">
                Led by our dynamic partners, Ojas Tiwari and Gagan Yadav, Ogan Overseas combines years of experience with a strong vision to become a leader in the export sector. They are dedicated to delivering outstanding service and building a prosperous future on the global stage.
            </p>
        </div>

        <div className="bg-white rounded-xl shadow-2xl p-8">
            <h3 className="text-3xl font-bold text-gray-800 mb-4">Our Values</h3>
            <p className="text-lg text-gray-700 mb-6">
                We believe in **excellence**, **integrity**, and **customer satisfaction**. Our values guide every decision we make, from sourcing the highest quality products to ensuring seamless logistics and building lasting partnerships with our clients. We are committed to transparency, reliability, and continuous improvement.
            </p>
        </div>
    </div>
);

const ImageGalleryPage = () => (
    <div className="container mx-auto px-4 py-16">
        <h2 className="text-4xl md:text-5xl font-extrabold text-center text-gray-900 mb-12">Our Operations in Pictures</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryImages.map((image, index) => (
                <div key={index} className="rounded-xl shadow-lg overflow-hidden transition duration-300 ease-in-out transform hover:scale-105 hover:shadow-2xl">
                    <img src={image} alt={`Gallery image ${index + 1}`} className="w-full h-auto object-cover"/>
                </div>
            ))}
        </div>
    </div>
);

// Modal component for form submission success/error
const Modal = ({ message, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded-lg shadow-xl max-w-sm mx-auto text-center">
            <p className="text-lg font-semibold mb-4 text-gray-900">{message}</p>
            <button
                onClick={onClose}
                className="bg-red-800 text-white font-semibold py-2 px-6 rounded-full transition duration-300 hover:bg-red-700"
            >
                Close
            </button>
        </div>
    </div>
);

const App = () => {
    // State for Firebase instances and user
    const [db, setDb] = useState(null);
    const [auth, setAuth] = useState(null);
    const [userId, setUserId] = useState(null);

    // Reducer for contact form state
    const [formState, dispatch] = useReducer(formReducer, {
        name: '',
        email: '',
        message: '',
        status: 'idle', // idle | submitting | success | error
    });

    // Handle navigation between sections/pages
    const [activeSection, setActiveSection] = useState('home');
    const [selectedProduct, setSelectedProduct] = useState(null);

    // Firebase Initialization & Authentication
    useEffect(() => {
        const initializeFirebase = async () => {
            try {
                const firebaseConfig = JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
                const app = initializeApp(firebaseConfig);
                const firestore = getFirestore(app);
                const authentication = getAuth(app);

                setDb(firestore);
                setAuth(authentication);

                if (typeof __initial_auth_token !== 'undefined') {
                    await signInWithCustomToken(authentication, __initial_auth_token);
                } else {
                    await signInAnonymously(authentication);
                }

                onAuthStateChanged(authentication, (user) => {
                    if (user) {
                        setUserId(user.uid);
                    } else {
                        setUserId(null);
                    }
                });
            } catch (error) {
                console.error("Firebase initialization failed:", error);
            }
        };
        initializeFirebase();
    }, []);

    // Function to handle form submission
    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!db || !userId) {
            dispatch({ type: 'SET_STATUS', status: 'error' });
            return;
        }

        dispatch({ type: 'SET_STATUS', status: 'submitting' });

        try {
            const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
            const contactFormCollection = collection(db, `/artifacts/${appId}/public/data/contactFormSubmissions`);

            await addDoc(contactFormCollection, {
                name: formState.name,
                email: formState.email,
                message: formState.message,
                timestamp: new Date().toISOString(),
                userId: userId,
                // Add selected product details if available
                productInterest: selectedProduct ? selectedProduct.name : 'General Inquiry'
            });

            dispatch({ type: 'SET_STATUS', status: 'success' });
            // dispatch({ type: 'RESET_FORM' });

        } catch (error) {
            console.error("Error submitting form: ", error);
            dispatch({ type: 'SET_STATUS', status: 'error' });
        }
    };

    // Helper for rendering form status message
    const renderFormStatus = () => {
        switch (formState.status) {
            case 'submitting':
                return <p className="text-sm font-semibold text-gray-700">Submitting...</p>;
            case 'success':
                return <Modal message="Message sent successfully! We will get back to you shortly." onClose={() => dispatch({ type: 'SET_STATUS', status: 'idle' })} />;
            case 'error':
                return <Modal message="Something went wrong. Please try again later." onClose={() => dispatch({ type: 'SET_STATUS', status: 'idle' })} />;
            default:
                return null;
        }
    };

    // Conditional rendering based on activeSection and selectedProduct
    const renderContent = () => {
        if (selectedProduct) {
            return <ProductDetailPage product={selectedProduct} onBackClick={() => setSelectedProduct(null)} />;
        }

        switch (activeSection) {
            case 'about':
                return <AboutPage />;
            case 'products':
                return <ProductsPage onProductSelect={setSelectedProduct} />;
            case 'gallery':
                return <ImageGalleryPage />;
            case 'contact':
                return (
                    <section id="contact" className="container mx-auto px-4 py-16">
                        <div className="bg-red-800 text-white rounded-lg p-12 shadow-xl">
                            <div className="max-w-xl mx-auto">
                                <h2 className="text-3xl md:text-4xl font-bold text-center mb-8">Get a Quote</h2>
                                <p className="text-lg text-center mb-8">Fill out the form below and we'll get back to you shortly.</p>
                                <form onSubmit={handleFormSubmit} className="space-y-6">
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
                                        <input
                                            type="text"
                                            id="name"
                                            value={formState.name}
                                            onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'name', value: e.target.value })}
                                            required
                                            className="w-full px-4 py-2 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
                                        <input
                                            type="email"
                                            id="email"
                                            value={formState.email}
                                            onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'email', value: e.target.value })}
                                            required
                                            className="w-full px-4 py-2 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="message" className="block text-sm font-medium mb-1">Message</label>
                                        <textarea
                                            id="message"
                                            rows="4"
                                            value={formState.message}
                                            onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'message', value: e.target.value })}
                                            required
                                            className="w-full px-4 py-2 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={formState.status === 'submitting'}
                                        className="w-full bg-white text-red-800 font-semibold py-3 px-8 rounded-full shadow-lg transition duration-300 ease-in-out hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {formState.status === 'submitting' ? 'Sending...' : 'Send Message'}
                                    </button>
                                    {renderFormStatus()}
                                </form>
                            </div>
                        </div>
                    </section>
                );
            case 'home':
            default:
                return (
                    <div className="space-y-16">
                        <section id="about-snippet" className="container mx-auto px-4 py-16">
                            <div className="flex flex-col lg:flex-row items-center lg:space-x-12">
                                <div className="lg:w-1/2 mb-8 lg:mb-0">
                                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Our Mission & Values</h2>
                                    <p className="text-gray-700 mb-4">
                                        At Ogan Overseas, we are driven by a commitment to excellence, integrity, and customer satisfaction. Our mission is to bridge global markets by sourcing and exporting the highest quality products from India, while building long-lasting partnerships based on trust and reliability.
                                    </p>
                                    <p className="text-gray-700">
                                        Led by our dynamic partners, Ojas Tiwari and Gagan Yadav, we combine years of experience with a strong vision to become a leader in the export sector. We believe in delivering outstanding service, creating value for our clients, and consistently surpassing industry standards.
                                    </p>
                                </div>
                                <div className="lg:w-1/2">
                                    <img src="https://placehold.co/800x600/e5e7eb/7d7d7d?text=Our+Team" alt="Ogan Overseas team meeting" className="rounded-lg shadow-xl w-full h-auto"/>
                                </div>
                            </div>
                        </section>

                        <section className="container mx-auto px-4 pb-16">
                            <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">Why Partner with Ogan Overseas?</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                <div className="flex flex-col items-center text-center p-6 bg-white rounded-lg shadow-md">
                                    <div className="text-red-800 mb-4">
                                        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">Quality Assurance</h3>
                                    <p className="text-gray-600 text-sm">We adhere to stringent quality control measures at every stage to ensure the finest products.</p>
                                </div>
                                <div className="flex flex-col items-center text-center p-6 bg-white rounded-lg shadow-md">
                                    <div className="text-red-800 mb-4">
                                        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M21 15.5l-2.5-2.5h-3.5v-6h3.5l2.5-2.5V3c0-1.66-1.34-3-3-3s-3 1.34-3 3v2.5h-3.5l-2.5 2.5v-2.5c0-1.66-1.34-3-3-3s-3 1.34-3 3v2.5H3v6h3.5l2.5 2.5v-2.5h3.5v6h-3.5l-2.5 2.5V21c0 1.66 1.34 3 3 3s3-1.34 3-3v-2.5h3.5l2.5-2.5v2.5c0 1.66 1.34 3 3 3s3-1.34 3-3v-2.5z"/>
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">Seamless Logistics</h3>
                                    <p className="text-gray-600 text-sm">Our expert team ensures smooth and hassle-free international trade and logistics processes.</p>
                                </div>
                                <div className="flex flex-col items-center text-center p-6 bg-white rounded-lg shadow-md">
                                    <div className="text-red-800 mb-4">
                                        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.96-7-8.93h2c0 3.31 2.69 6 6 6s6-2.69 6-6h2c0 4.97-3.05 8.44-7 8.93zM8 7c0-2.21 1.79-4 4-4s4 1.79 4 4v1H8V7z"/>
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">Global Reach</h3>
                                    <p className="text-gray-600 text-sm">We have a vast network and a strong reputation for reliability in the global marketplace.</p>
                                </div>
                                <div className="flex flex-col items-center text-center p-6 bg-white rounded-lg shadow-md">
                                    <div className="text-red-800 mb-4">
                                        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">Client Satisfaction</h3>
                                    <p className="text-gray-600 text-sm">Our dedication ensures we go the extra mile to meet your needs and exceed expectations.</p>
                                </div>
                            </div>
                        </section>

                        <section className="bg-gray-100 py-16">
                            <div className="container mx-auto px-4 text-center">
                                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-12">Trusted by Global Partners</h2>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-8 items-center justify-center">
                                    {clientLogos.map((logo, index) => (
                                        <div key={index} className="opacity-70 hover:opacity-100 transition-opacity duration-300">
                                            <img src={logo} alt={`Client logo ${index + 1}`} className="mx-auto h-16 w-auto"/>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        <section className="bg-gray-100 py-16">
                            <div className="container mx-auto px-4 text-center">
                                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-12">What Our Clients Say</h2>
                                <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-md">
                                    <p className="text-xl italic text-gray-700 mb-6">
                                        "Ogan Overseas has been a reliable and professional partner for our import needs. Their commitment to quality and seamless logistics has made our partnership a huge success."
                                    </p>
                                    <p className="text-lg font-medium text-gray-900">- International Partner</p>
                                    <p className="text-sm text-gray-500">Global Foods Inc.</p>
                                </div>
                            </div>
                        </section>

                        <section id="contact" className="container mx-auto px-4">
                            <div className="bg-red-800 text-white rounded-lg p-12 shadow-xl">
                                <div className="max-w-xl mx-auto">
                                    <h2 className="text-3xl md:text-4xl font-bold text-center mb-8">Get a Quote</h2>
                                    <p className="text-lg text-center mb-8">Fill out the form below and we'll get back to you shortly.</p>
                                    <form onSubmit={handleFormSubmit} className="space-y-6">
                                        <div>
                                            <label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
                                            <input
                                                type="text"
                                                id="name"
                                                value={formState.name}
                                                onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'name', value: e.target.value })}
                                                required
                                                className="w-full px-4 py-2 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
                                            <input
                                                type="email"
                                                id="email"
                                                value={formState.email}
                                                onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'email', value: e.target.value })}
                                                required
                                                className="w-full px-4 py-2 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="message" className="block text-sm font-medium mb-1">Message</label>
                                            <textarea
                                                id="message"
                                                rows="4"
                                                value={formState.message}
                                                onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'message', value: e.target.value })}
                                                required
                                                className="w-full px-4 py-2 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                                            ></textarea>
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={formState.status === 'submitting'}
                                            className="w-full bg-white text-red-800 font-semibold py-3 px-8 rounded-full shadow-lg transition duration-300 ease-in-out hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {formState.status === 'submitting' ? 'Sending...' : 'Send Message'}
                                        </button>
                                        {renderFormStatus()}
                                    </form>
                                </div>
                            </div>
                        </section>
                    </div>
                );
        }
    };

    return (
        <div className="bg-gray-50 text-gray-800">
            <style>
                {`
                body {
                    font-family: 'Inter', sans-serif;
                    background-color: #f7f7f7;
                    color: #333;
                    line-height: 1.6;
                }
                .btn-primary:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                }
                .btn-primary:active {
                    transform: translateY(0);
                    box-shadow: none;
                }
                `}
            </style>

            {/* Header / Navbar Section */}
            <header className="bg-white shadow-sm sticky top-0 z-50">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <button onClick={() => { setActiveSection('home'); setSelectedProduct(null); }} className="text-2xl font-bold text-red-800">Ogan Overseas</button>
                    <nav className="hidden md:flex space-x-6">
                        <button onClick={() => { setActiveSection('home'); setSelectedProduct(null); }} className="text-gray-600 hover:text-red-800 transition duration-300">Home</button>
                        <button onClick={() => setActiveSection('about')} className="text-gray-600 hover:text-red-800 transition duration-300">About Us</button>
                        <button onClick={() => { setActiveSection('products'); setSelectedProduct(null); }} className="text-gray-600 hover:text-red-800 transition duration-300">Products</button>
                        <button onClick={() => setActiveSection('gallery')} className="text-gray-600 hover:text-red-800 transition duration-300">Gallery</button>
                        <button onClick={() => { setActiveSection('contact'); setSelectedProduct(null); }} className="text-gray-600 hover:text-red-800 transition duration-300">Contact</button>
                    </nav>
                </div>
            </header>

            <main>
                {/* Hero Section - Always visible */}
                <section id="hero" className="relative flex items-center justify-center text-center h-[70vh] md:h-[80vh] overflow-hidden rounded-b-xl">
                    <div className="absolute inset-0 bg-black opacity-50 z-10"></div>
                    <img src="https://placehold.co/1920x1080/000033/ffffff?text=SHIPPING+AND+LOGISTICS" alt="Logistics and trading background" className="absolute inset-0 w-full h-full object-cover"/>
                    <div className="relative z-20 px-4 md:px-8 text-white">
                        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight mb-4 drop-shadow-lg">
                            Global Trade, Simplified
                        </h1>
                        <p className="text-lg md:text-xl font-light mb-8 drop-shadow-md">
                            Your reliable partner for importing and exporting high-quality Indian goods.
                        </p>
                        <button onClick={() => { setActiveSection('contact'); setSelectedProduct(null); }} className="btn-primary inline-block bg-red-800 text-white font-semibold py-3 px-8 rounded-full shadow-lg transition duration-300 ease-in-out hover:bg-red-700">
                            Get a Quote
                        </button>
                    </div>
                </section>
                {renderContent()}
            </main>

            {/* Footer Section */}
            <footer className="bg-gray-900 text-gray-400 py-10">
                <div className="container mx-auto px-4 text-center text-sm md:text-left">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                        <p>&copy; 2025 Ogan Overseas. All Rights Reserved.</p>
                        <div className="flex space-x-6">
                            <a href="#" className="hover:text-white transition-colors duration-300">Privacy Policy</a>
                            <a href="#" className="hover:text-white transition-colors duration-300">Terms of Service</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default App;