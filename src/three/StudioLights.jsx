import { Environment, Lightformer } from "@react-three/drei"

// Lampu studio. Pantulan dibuat dari panel cahaya buatan (Lightformer),
// jadi tidak perlu mengunduh file HDR dari internet.
// Bayangan lantai ditangani oleh HeroStage (alas bayangan lunak yang mengikuti sepatu).
export default function StudioLights({ lite = false }) {
  return (
    <>
      <ambientLight intensity={0.24} />
      {/* Key light natural dari depan atas agar detail material dan sol terbaca jelas */}
      <directionalLight position={[3.5, 5, 4.5]} intensity={1.75} color="#fffaf3" />
      {/* Rim light netral dari belakang agar siluet sepatu terpisah bersih dari latar #101112 */}
      <directionalLight position={[-4.5, 2.5, -3.5]} intensity={1.45} color="#eaedf0" />
      {/* Fill kicker lembut dari belakang kanan */}
      <directionalLight position={[4.5, 1.4, -3]} intensity={0.85} color="#f4f4f0" />

      <Environment resolution={lite ? 128 : 256} frames={1}>
        {/* Softbox utama di atas */}
        <Lightformer form="rect" intensity={2.8} color="#ffffff" position={[0, 5, 0.5]} rotation-x={Math.PI / 2} scale={[11, 7, 1]} />
        {/* Strip vertikal kiri dan kanan untuk highlight memanjang yang natural */}
        <Lightformer form="rect" intensity={2.1} color="#d6d9dc" position={[-5.5, 1.2, 2]} rotation-y={Math.PI / 2} scale={[7, 2.4, 1]} />
        <Lightformer form="rect" intensity={1.85} color="#ffffff" position={[5.5, 1.5, 1.5]} rotation-y={-Math.PI / 2} scale={[7, 1.8, 1]} />
        {/* Sentuhan aksen lime sangat tipis dari belakang kanan */}
        <Lightformer form="rect" intensity={0.65} color="#a8d957" position={[4.5, 0.8, -4]} rotation-y={-Math.PI / 1.4} scale={[5, 1.6, 1]} />
        {/* Pantulan lantai agar sisi bawah sol tetap berdimensi */}
        <Lightformer form="rect" intensity={0.95} color="#8a8d91" position={[0, -3.5, 0]} rotation-x={-Math.PI / 2} scale={[10, 8, 1]} />
        {/* Ring netral lembut di belakang */}
        <Lightformer form="ring" intensity={0.75} color="#e2e5e0" position={[0, 2, -6]} scale={5} />
      </Environment>
    </>
  )
}
