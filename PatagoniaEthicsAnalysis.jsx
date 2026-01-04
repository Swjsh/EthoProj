import React from 'react';
import { Camera, BarChart3, CheckCircle2, AlertCircle } from 'lucide-react';

const PatagoniaEthicsAnalysis = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6" style={{backgroundColor: '#1a1a1a'}}>
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Score Badge */}
          <div className="flex-shrink-0">
            <div className="relative p-6 rounded-xl border-2 border-orange-500 bg-gray-800/50">
              <div className="text-center">
                <div className="text-xs text-gray-400 mb-1">Status</div>
                <div className="text-5xl font-bold text-white mb-1">56</div>
                <div className="text-xs text-orange-500 font-medium">MODERATE</div>
              </div>
            </div>
          </div>
          
          {/* Title Section */}
          <div className="flex-grow">
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">Patagonia</h1>
            <p className="text-lg text-gray-400 leading-relaxed max-w-3xl">
              Patagonia's commitment to environmental sustainability is overshadowed by 
              concerns about its treatment and greenwashing practices.
            </p>
          </div>
        </div>

        {/* Visual Impact Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Camera className="w-6 h-6 text-gray-400" />
            <h2 className="text-2xl font-semibold text-white">Visual Impact</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* First Image Card */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <div className="aspect-video bg-gray-700 rounded-lg mb-4 overflow-hidden">
                <img 
                  src="/api/placeholder/500/280" 
                  alt="Company headquarters showing operational scale"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-gray-300 text-sm mb-1">Company headquarters showing operational scale</p>
                  <p className="text-gray-500 text-xs">Source: Ralston</p>
                </div>
                <button className="text-gray-400 hover:text-white text-sm border border-gray-600 px-3 py-1 rounded">
                  View Source
                </button>
              </div>
            </div>

            {/* Second Image Card */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <div className="aspect-video bg-gray-700 rounded-lg mb-4 overflow-hidden">
                <img 
                  src="/api/placeholder/500/280" 
                  alt="Environmental impact documentation"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-gray-300 text-sm mb-1">Environmental impact documentation</p>
                  <p className="text-gray-500 text-xs">Source: Associated Press</p>
                </div>
                <button className="text-gray-400 hover:text-white text-sm border border-gray-600 px-3 py-1 rounded">
                  View Source
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Ethics Breakdown Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-gray-400" />
            <h2 className="text-2xl font-semibold text-white">Ethics Breakdown</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Labor Ethics */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-4 h-4 bg-red-500 rounded-sm flex items-center justify-center">
                  <AlertCircle className="w-3 h-3 text-white" />
                </div>
                <h3 className="text-lg font-medium text-white">Labor Ethics</h3>
                <div className="ml-auto text-2xl font-bold text-white">50</div>
              </div>
              <div className="mb-3">
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{width: '50%'}}></div>
                </div>
              </div>
              <div className="mb-2">
                <span className="text-red-400 text-sm font-medium">Mixed</span>
              </div>
              <p className="text-gray-400 text-sm">Poor work conditions and low supply chain</p>
            </div>

            {/* Consumer Protection */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-4 h-4 bg-yellow-500 rounded-sm flex items-center justify-center">
                  <AlertCircle className="w-3 h-3 text-white" />
                </div>
                <h3 className="text-lg font-medium text-white">Consumer Protection</h3>
                <div className="ml-auto text-2xl font-bold text-white">50</div>
              </div>
              <div className="mb-3">
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{width: '50%'}}></div>
                </div>
              </div>
              <div className="mb-2">
                <span className="text-yellow-400 text-sm font-medium">Mixed</span>
              </div>
              <p className="text-gray-400 text-sm">Greenwashing practices</p>
            </div>

            {/* Communities */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-4 h-4 bg-blue-500 rounded-sm flex items-center justify-center">
                  <AlertCircle className="w-3 h-3 text-white" />
                </div>
                <h3 className="text-lg font-medium text-white">Communities</h3>
                <div className="ml-auto text-2xl font-bold text-white">50</div>
              </div>
              <div className="mb-3">
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{width: '50%'}}></div>
                </div>
              </div>
              <div className="mb-2">
                <span className="text-yellow-400 text-sm font-medium">Not Enough Information</span>
              </div>
              <p className="text-gray-400 text-sm">Cultural appropriation and environmental impact</p>
            </div>

            {/* Environment */}
            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-4 h-4 bg-purple-500 rounded-sm flex items-center justify-center">
                  <AlertCircle className="w-3 h-3 text-white" />
                </div>
                <h3 className="text-lg font-medium text-white">Environment</h3>
                <div className="ml-auto text-2xl font-bold text-white">90</div>
              </div>
              <div className="mb-3">
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-indigo-600 h-2 rounded-full" style={{width: '90%'}}></div>
                </div>
              </div>
              <div className="mb-2">
                <span className="text-purple-400 text-sm font-medium">Mixed</span>
              </div>
              <p className="text-gray-400 text-sm">None Not Enough environmental impact</p>
            </div>
          </div>
        </div>

        {/* Key Findings Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Key Findings */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-5 h-5 text-gray-400">⚠️</div>
              <h3 className="text-xl font-semibold text-white">Key Findings</h3>
            </div>
            <div className="space-y-3">
              <p className="text-gray-400 text-sm leading-relaxed">
                Workers at Patagonia supply their 16 nominations while while 
                without op site yto at baqene yolure the hits aredy shet.
              </p>
              <div className="pt-2">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-white font-medium text-sm">Human Impact</p>
                </div>
              </div>
            </div>
          </div>

          {/* Keydings */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 text-gray-400">✕</div>
                <h3 className="text-xl font-semibold text-white">Keydings</h3>
              </div>
              <button className="text-gray-400 hover:text-white text-sm border border-gray-600 px-3 py-1 rounded">
                View Source
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-white text-sm font-medium">Skeetion Shimmer</span>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed pl-6">
                Fluid Slouining site wimeyxar obisuid comeu
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Right Diamond Icon */}
        <div className="flex justify-end">
          <div className="w-8 h-8 transform rotate-45 bg-gradient-to-r from-gray-600 to-gray-400 opacity-30"></div>
        </div>
      </div>
    </div>
  );
};

export default PatagoniaEthicsAnalysis;