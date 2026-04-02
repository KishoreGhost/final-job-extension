const path              = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyPlugin        = require('copy-webpack-plugin');
const MiniCssExtract    = require('mini-css-extract-plugin');

module.exports = (env, argv) => {
  const dev  = argv.mode !== 'production';
  const dist = path.resolve(__dirname, 'dist');

  return {
    mode: argv.mode || 'development',
    devtool: dev ? 'cheap-source-map' : false,

    entry: {
      popup:      './src/popup/index.jsx',
      options:    './src/options/index.jsx',
      background: './src/background/service-worker.js',
      content:    './src/content/content.js',
    },

    output: {
      path:          dist,
      filename:      '[name].js',
      chunkFilename: '[name].chunk.js',
      clean:         true,
    },

    resolve: {
      extensions: ['.js', '.jsx'],
    },

    module: {
      rules: [
        {
          test: /\.(js|jsx)$/,
          exclude: /node_modules/,
          use: { loader: 'babel-loader' },
        },
        {
          test: /\.css$/,
          use:  [MiniCssExtract.loader, 'css-loader'],
        },
      ],
    },

    plugins: [
      new MiniCssExtract({ filename: '[name].css' }),

      new HtmlWebpackPlugin({
        template: './public/popup.html',
        filename: 'popup.html',
        chunks:   ['popup'],
      }),
      new HtmlWebpackPlugin({
        template: './public/options.html',
        filename: 'options.html',
        chunks:   ['options'],
      }),

      new CopyPlugin({
        patterns: [
          { from: 'manifest.json', to: 'manifest.json' },
          { from: 'public/icons', to: 'icons', noErrorOnMissing: true },
        ],
      }),
    ],

    optimization: {
      splitChunks: {
        chunks: 'all',
        name:   'vendor',
        cacheGroups: {
          defaultVendors: {
            test:     /[\\/]node_modules[\\/]/,
            name:     'vendor',
            chunks:   (chunk) => chunk.name !== 'content' && chunk.name !== 'background',
            priority: -10,
          },
        },
      },
    },
  };
};
