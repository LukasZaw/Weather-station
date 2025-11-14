export async function fetchSensor<T = any>(endpoint: string): Promise<T> {
  const res = await fetch(`/api/${endpoint}`);
  if (!res.ok) throw new Error("Network response was not ok");
  return (await res.json()) as T;
}

export async function fetchData<T = any>(endpoint: string): Promise<T> {
  const res = await fetch(`/data/${endpoint}`);
  if (!res.ok) throw new Error("Network response was not ok");
  return (await res.json()) as T;
}
