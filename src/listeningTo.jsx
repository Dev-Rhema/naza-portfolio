export const getSong = () =>
  fetch("https://api.lanyard.rest/v1/users/517845601128284169")
    .then((response) => response.json())
    .then(({ data }) => {
      const song = data.activities.find((activity) => activity.type === 2);
      if (!song) return null;
      return { title: song.details, artist: song.state, cover: song.assets?.large_image?.replace("mp:", "https://media.discordapp.net/") };
    })
    .catch(() => null);
