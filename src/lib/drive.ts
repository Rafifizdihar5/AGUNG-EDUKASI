// Sementara aset diambil langsung dari Google Drive (folder harus "Siapa saja yang memiliki link: Viewer").
// Setelah aset final, unduh dan pindahkan ke folder public/ agar lebih cepat dan tidak bergantung pada Drive.
export const driveThumb = (id: string, w = 400) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
export const driveVideo = (id: string) => `https://drive.google.com/file/d/${id}/preview`;
// Untuk logo: tetap menjaga transparansi PNG (thumbnail Drive biasa mengubahnya jadi hitam)
export const driveImg = (id: string, w = 400) => `https://lh3.googleusercontent.com/d/${id}=w${w}`;
