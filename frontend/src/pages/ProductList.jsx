import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { useTheme } from '../context/ThemeContext';

// Retrieve the base URL from the Vite environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function ProductList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { theme } = useTheme();

  // Debounce search query changes
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch product categories on mount
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/categories/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load categories');
        }
        return response.json();
      })
      .then((data) => {
        setCategories(data);
      })
      .catch((err) => {
        console.error('Error fetching categories:', err);
      });
  }, []);

  // Fetch products based on filters
  useEffect(() => {
    setLoading(true);
    let url = `${API_BASE_URL}/api/products/`;
    const params = [];
    if (debouncedSearch.trim()) {
      params.push(`search=${encodeURIComponent(debouncedSearch.trim())}`);
    }
    if (selectedCategory) {
      params.push(`category=${selectedCategory}`);
    }
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }

    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
        setError(null);
      })
      .catch((err) => {
        console.error('Error fetching products:', err);
        setError('Failed to load products from catalog');
        setLoading(false);
      });
  }, [debouncedSearch, selectedCategory]);

  const getFilterBtnClass = (isActive) => {
    if (theme === 'retro') {
      return `cursor-pointer px-3.5 py-1.5 uppercase text-[10px] tracking-wider font-bold transition-none border-2 ${
        isActive
          ? 'bg-[#c0c0c0] text-black border-[#808080_#fff_#fff_#808080] [box-shadow:inset_1px_1px_0_#404040,inset_-1px_-1px_0_#dfdfdf] translate-x-[1px] translate-y-[1px]'
          : 'bg-[#c0c0c0] text-black border-[#fff_#808080_#808080_#fff] [box-shadow:inset_-1px_-1px_0_#404040,inset_1px_1px_0_#dfdfdf] active:border-[#808080_#fff_#fff_#808080] active:translate-x-[1px] active:translate-y-[1px]'
      }`;
    }
    return `cursor-pointer px-3.5 py-1.5 border-2 border-black font-extrabold uppercase text-[10px] tracking-wider transition-colors duration-100 ${
      isActive
        ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000] -translate-y-[1px]'
        : 'bg-white text-black hover:bg-black hover:text-white shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none'
    }`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {theme === 'retro' && (
        <div className="mb-6">
          <marquee scrollamount="6" className="w-full bg-[#000080] text-yellow-300 font-bold font-mono py-1.5 border-2 border-[#808080] [border-style:outset] text-xs select-none">
            🔥 WELCOME TO QUICKSHOP '97! 🔥 BEST VIEWED IN NETSCAPE NAVIGATOR 4.0! 🔥 RUNNING ON WINDOWS 95! 🔥
          </marquee>
        </div>
      )}

      <h1 className={`text-4xl font-black uppercase tracking-tighter text-left select-none ${theme === 'retro' ? 'retro-rainbow' : 'text-black border-b-4 border-black pb-4 mb-6'}`}>
        Catalog / Products
      </h1>
      {theme === 'retro' && <div className="hr-groove mb-6" />}

      {/* Filter and Search Bar Section */}
      <div className="mb-8 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center select-none">
        {/* Search Bar */}
        <div className="w-full md:max-w-md relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full dynamic-input uppercase text-xs input-with-icon"
          />
          <svg className="w-4 h-4 text-black absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto mt-2 md:mt-0">
          <button
            onClick={() => setSelectedCategory(null)}
            className={getFilterBtnClass(selectedCategory === null)}
          >
            ALL
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id === selectedCategory ? null : category.id)}
              className={getFilterBtnClass(selectedCategory === category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="py-12 text-left select-none">
          <p className={`text-xl font-bold uppercase tracking-wider text-black ${theme === 'retro' ? 'retro-blink font-mono' : 'animate-pulse'}`}>
            Loading Products...
          </p>
        </div>
      )}
      
      {error && (
        <div className="dynamic-card p-1 mb-8 max-w-md">
          {theme === 'retro' && (
            <div className="bg-[#ff0000] px-2 py-0.5 flex justify-between items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none">
              <span>CRITICAL ERROR</span>
              <div className="w-3.5 h-3.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#808080] border-b-[#808080] flex items-center justify-center text-black text-[9px]">X</div>
            </div>
          )}
          <div className="dynamic-card-inner p-6 bg-white text-left select-none">
            <p className="text-lg font-black uppercase text-black">Error loading catalog</p>
            <p className="text-sm font-semibold uppercase text-black mt-1 font-mono">{error}</p>
          </div>
        </div>
      )}
      
      {!loading && !error && products.length === 0 && (
        <div className="dynamic-card p-1 max-w-md mx-auto my-12">
          {theme === 'retro' && (
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex justify-between items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none">
              <span>ALERT</span>
              <div className="w-3.5 h-3.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#808080] border-b-[#808080] flex items-center justify-center text-black text-[9px]">X</div>
            </div>
          )}
          <div className="dynamic-card-inner p-8 bg-white text-center select-none">
            <p className="text-lg font-black uppercase text-black">No products found</p>
            <p className="text-xs font-semibold uppercase text-gray-500 mt-1 leading-relaxed font-mono">
              We couldn't find any products matching your selection. Try clearing search keywords or selecting a different category.
            </p>
          </div>
        </div>
      )}

      {/* Grid container to render product cards cleanly */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductList;
