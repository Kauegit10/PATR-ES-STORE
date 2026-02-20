import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingCart, 
  User, 
  Sun, 
  Moon, 
  LogOut, 
  Plus, 
  Trash2, 
  ChevronRight, 
  Search,
  Package,
  Users,
  History,
  Menu,
  X,
  MessageCircle,
  Star
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utils ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const fixImageUrl = (url: string) => {
  if (!url) return 'https://picsum.photos/400/300?text=Sem+Imagem';
  // ImgBB viewer to direct link conversion attempt
  if (url.includes('ibb.co/') && !url.includes('i.ibb.co/')) {
    // This is a heuristic, ImgBB usually has a direct link starting with i.ibb.co
    // If the user provides a viewer link, we can't easily get the direct one without scraping
    // but we can try to warn or at least show the link.
    // For now, we'll just return it and hope it's a direct link or the user fixes it.
    return url;
  }
  return url;
};

// --- Contexts ---
const AuthContext = createContext<any>(null);
const CartContext = createContext<any>(null);
const ThemeContext = createContext<any>(null);

// --- Components ---

const CarnivalBackground = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[-1]">
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-primary/10"
          initial={{ 
            x: Math.random() * window.innerWidth, 
            y: -100,
            rotate: 0,
            scale: 0.5 + Math.random()
          }}
          animate={{ 
            y: window.innerHeight + 100,
            rotate: 360,
            x: (Math.random() - 0.5) * 200 + (Math.random() * window.innerWidth)
          }}
          transition={{ 
            duration: 10 + Math.random() * 20, 
            repeat: Infinity, 
            ease: "linear",
            delay: Math.random() * 10
          }}
        >
          {i % 3 === 0 ? <Star size={40} fill="currentColor" /> : <div className="w-4 h-4 rounded-full bg-current" />}
        </motion.div>
      ))}
    </div>
  );
};

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { cart } = useContext(CartContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-black/5 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-xl animate-float">
              P
            </div>
            <span className="text-xl font-black tracking-tighter text-secondary dark:text-white hidden sm:block">
              PATRÕES STORE
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">Início</Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-sm font-medium text-primary flex items-center gap-1">
                <Package size={16} /> Painel Adm
              </Link>
            )}
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Link to="/cart" className="relative p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
              <ShoppingCart size={20} />
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {cart.length}
                </span>
              )}
            </Link>
            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/profile" className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <User size={20} />
                </Link>
                <button onClick={logout} className="text-sm font-medium text-red-500 hover:text-red-600">Sair</button>
              </div>
            ) : (
              <Link to="/login" className="bg-primary text-white px-5 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-opacity">
                Entrar
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center space-x-4">
            <button onClick={toggleTheme} className="p-2">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-black border-b border-black/5 dark:border-white/10"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="block py-2 text-lg font-medium">Início</Link>
              <Link to="/cart" onClick={() => setIsMenuOpen(false)} className="block py-2 text-lg font-medium">Carrinho ({cart.length})</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="block py-2 text-lg font-medium text-primary">Painel Adm</Link>
              )}
              {user ? (
                <>
                  <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="block py-2 text-lg font-medium">Perfil</Link>
                  <button onClick={() => { logout(); setIsMenuOpen(false); }} className="block w-full text-left py-2 text-lg font-medium text-red-500">Sair</button>
                </>
              ) : (
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block py-2 text-lg font-medium text-primary">Entrar</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// --- Pages ---

const Home = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/products').then(res => res.json()),
      fetch('/api/categories').then(res => res.json())
    ]).then(([p, c]) => {
      setProducts(p);
      setCategories(c);
      setLoading(false);
    });
  }, []);

  const filteredProducts = selectedCategory 
    ? products.filter(p => p.category_id === selectedCategory)
    : products;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero */}
      <section className="relative rounded-3xl overflow-hidden mb-16 carnival-gradient text-white p-8 md:p-16">
        <div className="relative z-10 max-w-2xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black mb-6 leading-tight"
          >
            PATRÕES STORE chegou com o melhor da Internet!
          </motion.h1>
          <p className="text-lg md:text-xl opacity-90 mb-8">
            Contas de jogos e serviços de redes sociais, tudo isso você só encontra aqui. Aproveite o clima de Carnaval com preços exclusivos!
          </p>
          <div className="flex flex-wrap gap-4">
            <button className="bg-white text-primary px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform">
              Ver Ofertas
            </button>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
           {/* Decorative elements could go here */}
        </div>
      </section>

      {/* Categories */}
      <section className="mb-12 overflow-x-auto pb-4">
        <div className="flex space-x-4">
          <button 
            onClick={() => setSelectedCategory(null)}
            className={cn(
              "px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all",
              selectedCategory === null ? "bg-primary text-white" : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"
            )}
          >
            Todos
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all",
                selectedCategory === cat.id ? "bg-primary text-white" : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      {/* Products Grid */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {loading ? (
            [...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse bg-black/5 dark:bg-white/5 rounded-2xl h-80" />
            ))
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="col-span-full text-center py-20 opacity-50">
              Nenhum produto encontrado nesta categoria.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const ProductCard = ({ product }: any) => {
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleVisit = () => {
    if (user) {
      fetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, product_id: product.id })
      });
    }
    navigate(`/product/${product.id}`);
  };

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="group bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-black/5 dark:border-white/10 shadow-sm hover:shadow-xl transition-all"
    >
      <div className="aspect-[4/3] overflow-hidden relative cursor-pointer" onClick={handleVisit}>
        <img 
          src={fixImageUrl(product.image_url)} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 right-3 bg-white/90 dark:bg-black/90 px-3 py-1 rounded-full text-xs font-bold text-primary">
          {product.category_name}
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-bold text-lg mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-sm text-secondary/60 dark:text-white/60 mb-4 line-clamp-2 h-10">
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xl font-black text-primary">
            R$ {product.price.toFixed(2)}
          </span>
          <button 
            onClick={(e) => { e.stopPropagation(); addToCart(product); }}
            className="p-2 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            <ShoppingCart size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/products').then(res => res.json()).then(products => {
      const p = products.find((item: any) => item.id === Number(id));
      setProduct(p);
      if (p && user) {
        fetch('/api/visits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: user.id, product_id: p.id })
        });
      }
    });
  }, [id, user]);

  if (!product) return <div className="p-20 text-center">Carregando...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-3xl overflow-hidden border border-black/5 dark:border-white/10"
        >
          <img src={fixImageUrl(product.image_url)} className="w-full aspect-square object-cover" />
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col justify-center"
        >
          <div className="mb-6">
            <span className="bg-primary/10 text-primary px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider">
              {product.category_name}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">{product.name}</h1>
          <p className="text-3xl font-black text-primary mb-8">R$ {product.price.toFixed(2)}</p>
          
          <div className="bg-black/5 dark:bg-white/5 p-6 rounded-2xl mb-8">
            <h3 className="font-bold mb-2">Descrição</h3>
            <p className="opacity-70 leading-relaxed">{product.description}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => addToCart(product)}
              className="flex-1 bg-primary text-white py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              <ShoppingCart size={20} /> Adicionar ao Carrinho
            </button>
            <button 
              onClick={() => {
                const phone = product.whatsapp_number || '5500000000000';
                const message = encodeURIComponent(`Olá! Vi o produto "${product.name}" na PATRÕES STORE e gostaria de mais informações.`);
                window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
              }}
              className="flex-1 bg-green-500 text-white py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              <MessageCircle size={20} /> Comprar Agora
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const CartPage = () => {
  const { cart, removeFromCart, clearCart } = useContext(CartContext);
  const total = cart.reduce((acc: number, item: any) => acc + item.price, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    // We'll use the first product's whatsapp number or a default
    const product = cart[0];
    const phone = product.whatsapp_number || '5500000000000';
    const message = encodeURIComponent(`Olá! Gostaria de comprar os seguintes produtos na PATRÕES STORE:\n\n${cart.map((p: any) => `- ${p.name} (R$ ${p.price.toFixed(2)})`).join('\n')}\n\nTotal: R$ ${total.toFixed(2)}`);
    
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#0056b3', '#ffffff', '#0a0a0a']
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-black mb-8">Seu Carrinho</h1>
      
      {cart.length === 0 ? (
        <div className="text-center py-20 bg-black/5 dark:bg-white/5 rounded-3xl">
          <ShoppingCart size={64} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg opacity-50 mb-6">Seu carrinho está vazio.</p>
          <Link to="/" className="bg-primary text-white px-8 py-3 rounded-full font-bold">
            Voltar às Compras
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-black/5 dark:border-white/10 overflow-hidden">
            {cart.map((item: any, idx: number) => (
              <div key={idx} className="flex items-center p-4 border-b border-black/5 dark:border-white/10 last:border-0">
                <img src={fixImageUrl(item.image_url)} className="w-20 h-20 object-cover rounded-lg" />
                <div className="ml-4 flex-1">
                  <h3 className="font-bold">{item.name}</h3>
                  <p className="text-primary font-black">R$ {item.price.toFixed(2)}</p>
                  <p className="text-[10px] opacity-40">Whats: {item.whatsapp_number}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      const phone = item.whatsapp_number || '5500000000000';
                      const message = encodeURIComponent(`Olá! Gostaria de comprar o produto "${item.name}" (R$ ${item.price.toFixed(2)}) na PATRÕES STORE.`);
                      window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
                    }}
                    className="p-2 text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                    title="Finalizar este item"
                  >
                    <MessageCircle size={20} />
                  </button>
                  <button onClick={() => removeFromCart(idx)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-black/5 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-sm opacity-60">Total do Pedido</p>
              <p className="text-3xl font-black text-primary">R$ {total.toFixed(2)}</p>
            </div>
            <div className="flex gap-4 w-full sm:w-auto">
              <button onClick={clearCart} className="flex-1 sm:flex-none px-6 py-3 rounded-full font-bold border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5">
                Limpar
              </button>
              <button 
                onClick={handleCheckout}
                className="flex-1 sm:flex-none bg-green-500 text-white px-8 py-3 rounded-full font-bold flex items-center justify-center gap-2 hover:opacity-90"
              >
                <MessageCircle size={20} /> Finalizar no WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminPanel = () => {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [newProduct, setNewProduct] = useState({
    name: '', price: '', description: '', image_url: '', whatsapp_number: '', category_id: ''
  });

  useEffect(() => {
    if (user?.role !== 'admin') return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    const [p, u, c] = await Promise.all([
      fetch('/api/products').then(res => res.json()),
      fetch('/api/admin/users').then(res => res.json()),
      fetch('/api/categories').then(res => res.json())
    ]);
    setProducts(p);
    setUsers(u);
    setCategories(c);
    if (c.length > 0) setNewProduct(prev => ({ ...prev, category_id: c[0].id }));
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newProduct, price: parseFloat(newProduct.price) })
    });
    if (res.ok) {
      setNewProduct({ name: '', price: '', description: '', image_url: '', whatsapp_number: '', category_id: categories[0]?.id || '' });
      fetchData();
      alert('Produto adicionado!');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (confirm('Deseja remover este produto?')) {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  if (user?.role !== 'admin') return <div className="p-20 text-center">Acesso Negado</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-12">Painel Administrativo</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Add Product Form */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-black/5 dark:border-white/10 sticky top-24">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Plus className="text-primary" /> Adicionar Produto
            </h2>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase opacity-50 mb-1 block">Nome</label>
                <input 
                  required
                  value={newProduct.name}
                  onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full bg-black/5 dark:bg-white/5 border-0 rounded-xl px-4 py-3 focus:ring-2 ring-primary outline-none"
                  placeholder="Ex: Conta Valorant"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase opacity-50 mb-1 block">Preço (R$)</label>
                  <input 
                    required
                    type="number"
                    step="0.01"
                    value={newProduct.price}
                    onChange={e => setNewProduct({...newProduct, price: e.target.value})}
                    className="w-full bg-black/5 dark:bg-white/5 border-0 rounded-xl px-4 py-3 focus:ring-2 ring-primary outline-none"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase opacity-50 mb-1 block">Categoria</label>
                  <select 
                    value={newProduct.category_id}
                    onChange={e => setNewProduct({...newProduct, category_id: e.target.value})}
                    className="w-full bg-black/5 dark:bg-white/5 border-0 rounded-xl px-4 py-3 focus:ring-2 ring-primary outline-none"
                  >
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase opacity-50 mb-1 block">WhatsApp (Ex: 5511999999999)</label>
                <input 
                  required
                  value={newProduct.whatsapp_number}
                  onChange={e => setNewProduct({...newProduct, whatsapp_number: e.target.value})}
                  className="w-full bg-black/5 dark:bg-white/5 border-0 rounded-xl px-4 py-3 focus:ring-2 ring-primary outline-none"
                  placeholder="Número para redirecionar"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase opacity-50 mb-1 block">URL da Imagem</label>
                <div className="flex gap-2">
                  <input 
                    required
                    value={newProduct.image_url}
                    onChange={e => setNewProduct({...newProduct, image_url: e.target.value})}
                    className="flex-1 bg-black/5 dark:bg-white/5 border-0 rounded-xl px-4 py-3 focus:ring-2 ring-primary outline-none"
                    placeholder="https://..."
                  />
                  {newProduct.image_url && (
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-black/10">
                      <img src={fixImageUrl(newProduct.image_url)} className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
                <p className="text-[10px] mt-1 text-yellow-600 dark:text-yellow-400 font-medium">
                  Dica: Use links diretos (ex: i.ibb.co). Se usar ibb.co/xxx, a imagem pode não aparecer.
                </p>
              </div>
              <div>
                <label className="text-xs font-bold uppercase opacity-50 mb-1 block">Descrição</label>
                <textarea 
                  required
                  rows={3}
                  value={newProduct.description}
                  onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                  className="w-full bg-black/5 dark:bg-white/5 border-0 rounded-xl px-4 py-3 focus:ring-2 ring-primary outline-none resize-none"
                  placeholder="Detalhes do produto..."
                />
              </div>
              <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:opacity-90 transition-opacity">
                Salvar Produto
              </button>
            </form>
          </div>
        </div>

        {/* Product List & User List */}
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Package className="text-primary" /> Produtos Ativos ({products.length})
            </h2>
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-black/5 dark:border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5">
                      <th className="px-6 py-4 text-xs font-bold uppercase opacity-50">Produto</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase opacity-50">Preço</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase opacity-50">WhatsApp</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase opacity-50">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className="border-b border-black/5 dark:border-white/10 last:border-0 hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={fixImageUrl(p.image_url)} className="w-10 h-10 rounded-lg object-cover" />
                            <div>
                              <p className="font-bold">{p.name}</p>
                              <p className="text-xs opacity-50">{p.category_name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold text-primary">R$ {p.price.toFixed(2)}</td>
                        <td className="px-6 py-4 text-sm opacity-60">{p.whatsapp_number}</td>
                        <td className="px-6 py-4">
                          <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Users className="text-primary" /> Usuários Registrados ({users.length})
            </h2>
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-black/5 dark:border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5">
                      <th className="px-6 py-4 text-xs font-bold uppercase opacity-50">ID</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase opacity-50">Usuário</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase opacity-50">Cargo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-black/5 dark:border-white/10 last:border-0">
                        <td className="px-6 py-4 opacity-50">{u.id}</td>
                        <td className="px-6 py-4 font-bold">{u.username}</td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                            u.role === 'admin' ? "bg-primary text-white" : "bg-black/10 dark:bg-white/10"
                          )}>
                            {u.role}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { user } = useContext(AuthContext);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetch(`/api/visits/${user.id}`).then(res => res.json()).then(setHistory);
    }
  }, [user]);

  if (!user) return <div className="p-20 text-center">Por favor, faça login.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-black/5 dark:border-white/10 mb-12 flex items-center gap-6">
        <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center text-white text-3xl font-black">
          {user.username[0].toUpperCase()}
        </div>
        <div>
          <h1 className="text-3xl font-black">{user.username}</h1>
          <p className="opacity-50 uppercase text-xs font-bold tracking-widest">{user.role}</p>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <History className="text-primary" /> Histórico de Visitas
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {history.length > 0 ? (
          history.map((item, idx) => (
            <div key={idx} className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-black/5 dark:border-white/10 flex items-center gap-4">
              <img src={fixImageUrl(item.image_url)} className="w-16 h-16 rounded-xl object-cover" />
              <div>
                <h3 className="font-bold line-clamp-1">{item.name}</h3>
                <p className="text-primary font-black">R$ {item.price.toFixed(2)}</p>
                <p className="text-[10px] opacity-40">{new Date(item.visited_at).toLocaleDateString()}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 opacity-40 italic">
            Nenhum produto visitado recentemente.
          </div>
        )}
      </div>
    </div>
  );
};

const LoginPage = () => {
  const { login } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegister) {
      try {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok) {
          alert('Registrado com sucesso! Agora faça login.');
          setIsRegister(false);
        } else {
          alert(data.error || 'Erro ao registrar.');
        }
      } catch (error) {
        alert('Erro de conexão ao registrar.');
      }
    } else {
      const result = await login(username, password);
      if (result.success) navigate('/');
      else alert(result.error || 'Credenciais inválidas');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-zinc-900 p-8 md:p-12 rounded-3xl border border-black/5 dark:border-white/10 shadow-2xl w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white text-3xl font-black mx-auto mb-4 animate-float">
            P
          </div>
          <h1 className="text-3xl font-black">{isRegister ? 'Criar Conta' : 'Bem-vindo de volta'}</h1>
          <p className="opacity-50 mt-2">Acesse a PATRÕES STORE</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase opacity-50 mb-1 block">Usuário</label>
            <input 
              required
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full bg-black/5 dark:bg-white/5 border-0 rounded-xl px-4 py-4 focus:ring-2 ring-primary outline-none"
              placeholder="Seu nome de usuário"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase opacity-50 mb-1 block">Senha</label>
            <input 
              required
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-black/5 dark:bg-white/5 border-0 rounded-xl px-4 py-4 focus:ring-2 ring-primary outline-none"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:opacity-90 transition-opacity mt-4">
            {isRegister ? 'Registrar' : 'Entrar'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm">
          <button 
            onClick={() => setIsRegister(!isRegister)}
            className="text-primary font-bold hover:underline"
          >
            {isRegister ? 'Já tem uma conta? Entre aqui' : 'Não tem uma conta? Registre-se'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [cart, setCart] = useState<any[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    
    const savedCart = localStorage.getItem('cart');
    if (savedCart) setCart(JSON.parse(savedCart));

    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const login = async (username: string, password: string) => {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Erro desconhecido' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Erro de conexão com o servidor' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const addToCart = (product: any) => {
    const newCart = [...cart, product];
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    confetti({
      particleCount: 50,
      spread: 40,
      origin: { y: 0.8 },
      colors: ['#0056b3', '#ffffff']
    });
  };

  const removeFromCart = (index: number) => {
    const newCart = cart.filter((_, i) => i !== index);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
  };

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  return (
    <Router>
      <AuthContext.Provider value={{ user, login, logout }}>
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
          <ThemeContext.Provider value={{ theme, toggleTheme }}>
            <div className="min-h-screen bg-white dark:bg-black text-secondary dark:text-white font-sans selection:bg-primary selection:text-white">
              <CarnivalBackground />
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/admin" element={<AdminPanel />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Routes>
              </main>
              <footer className="py-12 border-t border-black/5 dark:border-white/10 mt-20">
                <div className="max-w-7xl mx-auto px-4 text-center">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white font-black text-2xl mx-auto mb-4">
                    P
                  </div>
                  <p className="font-black tracking-tighter text-xl mb-2">PATRÕES STORE</p>
                  <p className="text-sm opacity-50">© 2026 PATRÕES STORE. Todos os direitos reservados.</p>
                </div>
              </footer>
            </div>
          </ThemeContext.Provider>
        </CartContext.Provider>
      </AuthContext.Provider>
    </Router>
  );
}
