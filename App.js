import { useState, useRef } from "react";

const App = () => {
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    phone: '',
    address: '',
    notes: ''
  });
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    description: '',
    category: 'Flessibili',
    article: '',
    image: 'https://placehold.co/300x300/06b6d4/ffffff?text=Prodotto'
  });
  const fileInputRef = useRef(null);
  const orderFormRef = useRef(null);

  const categories = ['Tutti', 'Flessibili', 'Saliscendi', 'Docce', 'Lacci doccia', 'Varie'];
  const ADMIN_PASSWORD = 'gnservice2024';

  const initialProducts = [
    {
      id: 1,
      name: "Flessibile doccia 150cm",
      price: 12.99,
      article: "FLE-DOC-150",
      image: "https://placehold.co/300x300/06b6d4/ffffff?text=Flessibile",
      description: "Flessibile doccia in acciaio inox, lunghezza 150cm, connessione 1/2\"",
      category: "Flessibili",
      rating: 4.8
    },
    {
      id: 2,
      name: "Saliscendi regolabile",
      price: 28.50,
      article: "SAL-REG-01",
      image: "https://placehold.co/300x300/6b7280/ffffff?text=Saliscendi",
      description: "Saliscendi doccia regolabile in acciaio cromato, altezza regolabile",
      category: "Saliscendi",
      rating: 4.7
    },
    {
      id: 3,
      name: "Doccia a pioggia 20cm",
      price: 65.00,
      article: "DOC-PIOG-20",
      image: "https://placehold.co/300x300/f59e0b/ffffff?text=Doccia",
      description: "Doccia a pioggia quadrata 20x20cm, finitura cromata antigraffio",
      category: "Docce",
      rating: 4.9
    },
    {
      id: 4,
      name: "Laccio doccia in nylon",
      price: 6.50,
      article: "LAC-NYL-01",
      image: "https://placehold.co/300x300/10b981/ffffff?text=Laccio",
      description: "Laccio doccia in nylon rinforzato, colore bianco, lunghezza 1m",
      category: "Lacci doccia",
      rating: 4.6
    }
  ];

  const [products, setProducts] = useState(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState('Tutti');

  const filteredProducts = adminMode ? products : 
    (selectedCategory === 'Tutti' 
      ? products 
      : products.filter(product => product.category === selectedCategory));

  const addToCart = (product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    setShowCart(true);
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity === 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const generateOrderText = () => {
    return `RICHIEDENTE:
Ragione Sociale: ${formData.companyName}
Email: ${formData.email || 'Non specificata'}
Telefono: ${formData.phone || 'Non specificato'}
Indirizzo: ${formData.address || 'Non specificato'}

PRODOTTI ORDINATI:
${cart.map(item => 
  `- ${item.name} (Art: ${item.article}) x${item.quantity} - €${(item.price * item.quantity).toFixed(2)}`
).join('\n')}

TOTALE ORDINE: €${getTotalPrice().toFixed(2)}

NOTE: ${formData.notes || 'Nessuna nota aggiuntiva'}

PER NUOVI CLIENTI: Inviare i documenti aziendali a nugnesgiorgio@gmail.com per attivazione account.`;
  };

  const copyOrderToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generateOrderText());
      alert('✅ Ordine copiato negli appunti! Incollalo su WhatsApp, email o dove preferisci.');
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = generateOrderText();
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('✅ Ordine copiato negli appunti!');
    }
  };

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    
    if (cart.length === 0) {
      alert('Il carrello è vuoto!');
      return;
    }

    if (!formData.companyName) {
      alert('Per favore inserisci la ragione sociale');
      return;
    }

    // Mostra messaggio di successo
    setOrderSubmitted(true);
    setTimeout(() => setOrderSubmitted(false), 3000);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleNewProductChange = (e) => {
    const { name, value } = e.target;
    setNewProduct(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct(prev => ({
          ...prev,
          image: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addNewProduct = () => {
    if (!newProduct.name || !newProduct.price || !newProduct.description || !newProduct.article) {
      alert('Per favore compila tutti i campi obbligatori');
      return;
    }

    const product = {
      id: Date.now(),
      name: newProduct.name,
      price: parseFloat(newProduct.price),
      article: newProduct.article,
      description: newProduct.description,
      category: newProduct.category,
      image: newProduct.image,
      rating: 4.5
    };

    setProducts(prev => [...prev, product]);
    setNewProduct({
      name: '',
      price: '',
      description: '',
      category: 'Flessibili',
      article: '',
      image: 'https://placehold.co/300x300/06b6d4/ffffff?text=Prodotto'
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeProduct = (productId) => {
    if (window.confirm('Sei sicuro di voler eliminare questo prodotto?')) {
      setProducts(prev => prev.filter(p => p.id !== productId));
      setCart(prev => prev.filter(item => item.id !== productId));
    }
  };

  const handleAdminAccess = () => {
    if (password === ADMIN_PASSWORD) {
      setAdminMode(true);
      setShowPasswordModal(false);
      setPassword('');
    } else {
      alert('Password errata!');
    }
  };

  // Chiudi il carrello quando si clicca fuori
  useEffect(() => {
    const handleOutsideClick = (e) => {
      const cartModal = document.querySelector('.cart-modal');
      if (showCart && cartModal && !cartModal.contains(e.target)) {
        setShowCart(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showCart]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              {/* Logo GNService */}
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">GN</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">GNService</h1>
                <p className="text-xs text-gray-600">Idraulica</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {!adminMode && (
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="text-gray-600 hover:text-gray-800 text-xs"
                >
                  Admin
                </button>
              )}
              
              <button
                onClick={() => setShowCart(true)}
                className="relative bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-3 py-2 rounded-lg flex items-center space-x-1 text-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5 6m0 0h9" />
                </svg>
                <span>Carrello</span>
                {getTotalItems() > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {getTotalItems()}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xs w-full p-6">
            <h2 className="text-xl font-bold mb-4 text-center">Accesso Amministratore</h2>
            <p className="text-sm text-gray-600 mb-4 text-center">Inserisci la password</p>
            
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAdminAccess()}
              className="w-full px-3 py-2 border border-gray-300 rounded mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Password"
            />
            
            <div className="flex space-x-2">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 bg-gray-500 text-white py-2 rounded text-sm"
              >
                Annulla
              </button>
              <button
                onClick={handleAdminAccess}
                className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2 rounded text-sm"
              >
                Accedi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Panel - Versione semplificata */}
      {adminMode && (
        <section className="py-6 bg-gray-100 border-b">
          <div className="max-w-lg mx-auto px-4">
            <div className="bg-white rounded-xl p-4 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">Aggiungi Prodotto</h3>
                <button
                  onClick={() => setAdminMode(false)}
                  className="bg-gray-500 text-white px-3 py-1 rounded text-sm"
                >
                  Esci
                </button>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Nome prodotto *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={newProduct.name}
                    onChange={handleNewProductChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nome prodotto"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Codice Articolo *
                  </label>
                  <input
                    type="text"
                    name="article"
                    value={newProduct.article}
                    onChange={handleNewProductChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Codice articolo"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Prezzo (€) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={newProduct.price}
                    onChange={handleNewProductChange}
                    step="0.01"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Prezzo"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Descrizione *
                  </label>
                  <textarea
                    name="description"
                    value={newProduct.description}
                    onChange={handleNewProductChange}
                    rows="2"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Descrizione prodotto"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Categoria *
                  </label>
                  <select
                    name="category"
                    value={newProduct.category}
                    onChange={handleNewProductChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {categories.filter(cat => cat !== 'Tutti').map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Immagine del prodotto
                  </label>
                  <p className="text-xs text-gray-500 mb-1">L'immagine verrà visualizzata come placeholder fino al caricamento</p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="mt-4">
                <button
                  onClick={addNewProduct}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded text-sm font-medium"
                >
                  Aggiungi Prodotto
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Category Filter */}
      {!adminMode && (
        <section className="py-4 bg-white border-b">
          <div className="max-w-lg mx-auto px-4">
            <div className="flex flex-wrap justify-center gap-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products Grid */}
      <section className="py-6">
        <div className="max-w-lg mx-auto px-4">
          <div className="grid grid-cols-1 gap-4">
            {filteredProducts.length > 0 ? (
              filteredProducts.map(product => (
                <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="relative">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/300x300/6b7280/ffffff?text=Prodotto';
                      }}
                    />
                    <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded-full text-xs">
                      {product.rating}
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 inline ml-1" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.462a1 1 0 00.95-.69l1.07-3.292z" />
                      </svg>
                    </div>
                    
                    {adminMode && (
                      <button
                        onClick={() => removeProduct(product.id)}
                        className="absolute top-2 left-2 bg-red-500 text-white p-1 rounded-full"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                  
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="text-lg font-bold text-gray-900">{product.name}</h3>
                      <span className="text-lg font-bold text-blue-600">€{product.price.toFixed(2)}</span>
                    </div>
                    
                    <p className="text-gray-500 text-xs mb-1">Art: {product.article}</p>
                    <p className="text-gray-600 text-sm mb-3">{product.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {product.category}
                      </span>
                      {!adminMode && (
                        <button
                          onClick={() => addToCart(product)}
                          className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-3 py-1 rounded text-sm font-medium"
                        >
                          Aggiungi
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">Nessun prodotto disponibile</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-8 bg-gray-900 text-white">
        <div className="max-w-lg mx-auto px-4">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold mb-2">Contattaci</h2>
            <p className="text-sm opacity-90">Per ordini e informazioni</p>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-sm">WhatsApp</h3>
                <p className="text-xs text-gray-300">+39 3929168911</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-sm">Email</h3>
                <p className="text-xs text-gray-300">nugnesgiorgio@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-4">
        <div className="max-w-lg mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <div className="w-6 h-6 bg-gradient-to-r from-blue-600 to-cyan-500 rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">GN</span>
            </div>
            <span className="text-sm">GNService</span>
          </div>
          <p className="text-xs">&copy; 2024 GNService</p>
        </div>
      </footer>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="cart-modal bg-white rounded-2xl max-w-xs w-full max-h-96 overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">Carrello ({getTotalItems()})</h2>
              <button
                onClick={() => setShowCart(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-4 max-h-64 overflow-y-auto">
              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-6">Vuoto</p>
              ) : (
                <div className="space-y-3">
                  {cart.map(item => (
                    <div key={item.id} className="flex items-center space-x-3 p-3 border rounded">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded"
                        onError={(e) => {
                          e.target.src = 'https://placehold.co/60x60/6b7280/ffffff?text=Prod';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold truncate">{item.name}</h3>
                        <p className="text-blue-600 text-sm font-bold">€{item.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-500"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {cart.length > 0 && (
              <div className="border-t p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-bold">Totale:</span>
                  <span className="font-bold text-blue-600">
                    €{getTotalPrice().toFixed(2)}
                  </span>
                </div>
                
                <button
                  onClick={() => setShowCart(false)}
                  className="w-full bg-gray-500 text-white py-2 rounded text-sm"
                >
                  Continua
                </button>
                
                <button
                  onClick={() => {
                    setShowCart(false);
                    setTimeout(() => {
                      if (orderFormRef.current) {
                        orderFormRef.current.scrollIntoView({ behavior: 'smooth' });
                      }
                    }, 100);
                  }}
                  className="w-full mt-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-2 rounded text-sm font-medium"
                >
                  Ordina
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Form */}
      <section ref={orderFormRef} className="py-6 bg-gray-100">
        <div className="max-w-lg mx-auto px-4">
          <div className="bg-white rounded-xl shadow-xl p-4">
            <h2 className="text-xl font-bold text-center mb-4 text-gray-900">
              Completa l'ordine
            </h2>
            
            {orderSubmitted ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-green-600 mb-6">Ordine pronto per l'invio!</h3>
                
                <div className="bg-gray-50 p-4 rounded-lg mb-6 text-left">
                  <h4 className="font-bold mb-3">Dettagli ordine:</h4>
                  <p><strong>Ragione Sociale:</strong> {formData.companyName}</p>
                  <p><strong>Email:</strong> {formData.email || 'Non specificata'}</p>
                  <p><strong>Telefono:</strong> {formData.phone || 'Non specificato'}</p>
                  <p><strong>Indirizzo:</strong> {formData.address || 'Non specificato'}</p>
                  
                  <h4 className="font-bold mt-4 mb-2">Prodotti:</h4>
                  {cart.map(item => (
                    <p key={item.id} className="text-sm">
                      • {item.name} x{item.quantity} - €{(item.price * item.quantity).toFixed(2)}
                    </p>
                  ))}
                  
                  <p className="font-bold mt-3">Totale: €{getTotalPrice().toFixed(2)}</p>
                  
                  {formData.notes && (
                    <>
                      <h4 className="font-bold mt-4 mb-2">Note:</h4>
                      <p>{formData.notes}</p>
                    </>
                  )}
                </div>
                
                <button
                  onClick={copyOrderToClipboard}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-4 rounded-lg font-bold text-lg hover:from-blue-700 hover:to-cyan-600 transition-all duration-300 flex items-center justify-center space-x-3"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0v4m0-4v4" />
                  </svg>
                  <span>Copia Tutto</span>
                </button>
                
                <p className="text-sm text-gray-600 mt-4">
                  ✅ Copia automaticamente tutti i dettagli<br/>
                  📱 Incollali su WhatsApp, email o dove preferisci
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitOrder} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Ragione Sociale *
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Es: Edil Costruzioni S.r.l."
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="email@azienda.it"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Telefono
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="+39 0823 123456"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Indirizzo
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Via Roma 1, 81100 Caserta"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Note
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Orari consegna, ecc..."
                  />
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-3">
                  <h4 className="font-bold text-blue-800 mb-2">Per nuovi clienti:</h4>
                  <p className="text-sm text-blue-700">
                    Inviare i documenti aziendali all'indirizzo email <strong>nugnesgiorgio@gmail.com</strong> per attivare l'account cliente.
                  </p>
                </div>
                
                <div className="bg-gray-50 p-3 rounded">
                  <h3 className="font-bold text-sm mb-2">Riepilogo</h3>
                  <div className="space-y-1 mb-2">
                    {cart.map(item => (
                      <div key={item.id} className="flex justify-between text-xs">
                        <span>{item.name} x{item.quantity}</span>
                        <span>€{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-2 flex justify-between font-bold">
                    <span>Totale</span>
                    <span className="text-blue-600">€{getTotalPrice().toFixed(2)}</span>
                  </div>
                </div>
                
                <button
                  type="submit"
                  disabled={cart.length === 0}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-3 rounded font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Procedi con l'ordine
                </button>
                
                <p className="text-xs text-gray-600 text-center">
                  Clicca per preparare l'ordine, poi copia e invia
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default App;
