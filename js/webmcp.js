/* WebMCP: exposes a few read-only tools to in-browser AI agents (no-op if unsupported). */
(function () {
  var mc = navigator.modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return;
  function text(obj) { return { content: [{ type: 'text', text: typeof obj === 'string' ? obj : JSON.stringify(obj) }] }; }
  var packages = {
    note: 'Prices are the same in CAD or USD. Admin and social packages are monthly; website packages are one-time.',
    administrative_support: [
      { name: 'Essential', hours_per_month: 10, price: 395 }, { name: 'Core', hours_per_month: 20, price: 750 },
      { name: 'Advanced', hours_per_month: 40, price: 1400 }, { name: 'Premier', hours_per_month: 80, price: 2600 },
      { name: 'Executive', hours_per_month: 120, price: 3600 }],
    social_media_management: [
      { name: 'Starter', posts_per_month: 10, price: 550 }, { name: 'Professional', posts_per_month: 20, price: 950 },
      { name: 'Media Boss', posts_per_month: 30, price: 1450 }],
    website_design: [{ name: 'Web Essentials', price: 700 }, { name: 'Web Pro', price: 1650 }],
    details: 'https://prestovirtuals.ca/pricing.html'
  };
  try {
    mc.registerTool({
      name: 'list_packages',
      description: 'List Presto Virtual Assistance Services packages and prices (admin support, social media management, website design).',
      inputSchema: { type: 'object', properties: {} },
      execute: function () { return text(packages); }
    });
    mc.registerTool({
      name: 'get_contact_details',
      description: 'Get contact details, location and hours for Presto Virtual Assistance Services.',
      inputSchema: { type: 'object', properties: {} },
      execute: function () {
        return text({ email: 'info@prestovirtuals.ca', location: 'Mississauga, Ontario. Serving Canada and the USA', hours: 'Mon to Fri, 9am to 5pm ET', contact_page: 'https://prestovirtuals.ca/contact.html' });
      }
    });
    mc.registerTool({
      name: 'book_free_call',
      description: 'Get the link to book a free 30-minute discovery call with Presto Virtual Assistance Services.',
      inputSchema: { type: 'object', properties: {} },
      execute: function () { return text({ booking_url: 'https://calendly.com/presto_virtual/30min' }); }
    });
  } catch (e) { /* ignore */ }
})();
