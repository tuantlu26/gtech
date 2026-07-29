export type Camera = {
  id: number
  name: string
  type: string
  status: string
  image: string
}

// Gán random 1 trong 3 ảnh demo cho mỗi camera khi export
const DEMO_IMAGES = [
  '/cong_ben_1.jpeg',
  '/cong_ben_3.jpg',
  '/cong_ben_xe_2.jpg',
]
export const CAMERAS = [
  // Camera cổng chính
  {
    id: 1,
    name: 'Cam #1_1668x175_cầu 110',
    type: 'Camera cổng chính',
    status: 'Đèn xanh',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  {
    id: 2,
    name: 'Cam #2_1668x175_cầu 110',
    type: 'Camera cổng chính',
    status: 'Đèn xanh',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  {
    id: 3,
    name: 'Cam #3_1668x175_cầu 110',
    type: 'Camera cổng chính',
    status: 'Đèn xanh',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  {
    id: 4,
    name: 'Cam #4_1668x175_cầu 110',
    type: 'Camera cổng chính',
    status: 'Đèn xanh',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  // Camera bãi đỗ A
  {
    id: 5,
    name: 'Cam #5_Bãi đỗ A',
    type: 'Camera bãi đỗ A',
    status: 'Đèn đỏ',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  {
    id: 6,
    name: 'Cam #6_Bãi đỗ A',
    type: 'Camera bãi đỗ A',
    status: 'Đèn xanh',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  {
    id: 7,
    name: 'Cam #7_Bãi đỗ A',
    type: 'Camera bãi đỗ A',
    status: 'Đèn xanh',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  // Camera bãi đỗ B
  {
    id: 8,
    name: 'Cam #8_Bãi đỗ B',
    type: 'Camera bãi đỗ B',
    status: 'Đèn xanh',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  {
    id: 9,
    name: 'Cam #9_Bãi đỗ B',
    type: 'Camera bãi đỗ B',
    status: 'Đèn đỏ',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  // Camera cổng phụ A
  {
    id: 10,
    name: 'Cam #10_Cổng phụ A',
    type: 'Camera cổng phụ A',
    status: 'Đèn xanh',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  {
    id: 11,
    name: 'Cam #11_Cổng phụ A',
    type: 'Camera cổng phụ A',
    status: 'Đèn đỏ',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  // Camera cổng phụ B
  {
    id: 12,
    name: 'Cam #12_Cổng phụ B',
    type: 'Camera cổng phụ B',
    status: 'Đèn xanh',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
  {
    id: 13,
    name: 'Cam #13_Cổng phụ B',
    type: 'Camera cổng phụ B',
    status: 'Đèn đỏ',
    image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
  },
].map((cam) => ({
  ...cam,
  image: DEMO_IMAGES[Math.floor(Math.random() * DEMO_IMAGES.length)],
}))
