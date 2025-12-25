# FCJ Security AWS Blog

A minimal blog website for FCJ Security AWS team, inspired by PwnedLabs blog design.

## Features

- **Responsive Design**: Mobile-first approach with Bootstrap 5
- **Modern UI**: Clean, professional layout
- **Blog Structure**: Homepage with featured posts and individual post pages
- **AWS Security Focus**: Content tailored for AWS security professionals
- **Fast Loading**: Minimal dependencies, optimized performance

## File Structure

```
fcj-security-blog/
├── index.html          # Main blog homepage
├── post.html           # Sample blog post page
├── styles.css          # Custom CSS styles
└── README.md          # This file
```

## Quick Start

1. **Clone or download** the files to your web server
2. **Open index.html** in your browser to view the homepage
3. **Open post.html** to see a sample blog post layout

## Customization

### Adding New Posts
- Copy `post.html` and modify the content
- Update the post cards in `index.html` to link to new posts
- Add new post metadata (title, date, category)

### Styling Changes
- Modify `styles.css` for custom colors and layouts
- Update CSS variables in `:root` for theme changes
- Bootstrap classes can be overridden as needed

### Content Areas
- **Hero Section**: Update title and description in `index.html`
- **Navigation**: Modify navbar links in both HTML files
- **Footer**: Update company information and links

## Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Custom styles with CSS Grid/Flexbox
- **Bootstrap 5**: Responsive framework
- **JavaScript**: Bootstrap components (navbar, modals)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Deployment

### Static Hosting
- Upload files to any web server
- Works with GitHub Pages, Netlify, Vercel
- No server-side requirements

### Local Development
```bash
# Simple HTTP server
python -m http.server 8000
# or
npx serve .
```

## License

MIT License - feel free to use and modify for your needs.
