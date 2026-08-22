const siteId = "a1032f20-8106-41b8-bb6c-46660a235a1b";
const token = process.env.NETLIFY_AUTH_TOKEN;

if (!token) throw new Error("NETLIFY_AUTH_TOKEN is required");

const response = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}`, {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ name: "hearth-thailand" }),
});

if (!response.ok) throw new Error(`Netlify site rename failed (HTTP ${response.status})`);

const site = await response.json();
console.log(JSON.stringify({ siteId: site.id, name: site.name, url: site.ssl_url ?? site.url }));
