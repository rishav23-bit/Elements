const providers = [
  {
    name: 'seedance-hf-primary',
    url: process.env.SEEDANCE_HF_API_URL,
    key: process.env.SEEDANCE_HF_API_KEY_1
  },
  {
    name: 'seedance-hf-backup',
    url: process.env.SEEDANCE_HF_API_URL,
    key: process.env.SEEDANCE_HF_API_KEY_2
  }
];

export async function callGenerationProvider(payload: unknown) {
  for (const provider of providers) {
    if (!provider.url || !provider.key) continue;
    const res = await fetch(provider.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${provider.key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) return res.json();
  }

  throw new Error('All generation providers failed.');
}
