export async function fetchSong(musicUrl) {
  let response;

  try {
    response = await fetch(`/api/song?music_url=${encodeURIComponent(musicUrl)}`);
  } catch {
    throw new Error('无法连接到解析服务，请稍后重试');
  }

  if (!response.ok) {
    throw new Error('服务暂时不可用，请稍后重试');
  }

  const payload = await response.json();

  if (payload.code !== 200) {
    throw new Error(payload.msg || '解析失败，请检查链接');
  }

  return payload.data;
}
