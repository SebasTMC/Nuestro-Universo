import * as THREE from 'three'
import { quality, art } from '../config/site'
import { get } from '../utils/ui'

export function renderSpace(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  fail: () => void,
) {
  const low = innerWidth < 820 || navigator.hardwareConcurrency <= 4
  const { particles, dpr, fps } = low ? quality.low : quality.high
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: false })
  renderer.setPixelRatio(Math.min(devicePixelRatio, dpr))
  host.appendChild(canvas)
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(48, 1, 1, 4000)
  const distance = 900 / Math.tan((Math.PI * cam.fov) / 360)
  const position = new Float32Array(particles * 3)
  const colors = new Float32Array(particles * 3)
  // A tilted torus of dust surrounded by a deeper field of points.
  for (let i = 0; i < particles; i++) {
    const angle = Math.random() * Math.PI * 2
    const ring = i < particles * 0.45
    const radius = ring ? 175 + Math.random() ** 1.8 * 255 : 300 + Math.random() * 1200
    const x = Math.cos(angle) * radius,
      y = Math.sin(angle) * radius
    const z = ring
      ? Math.sin(angle) * radius * 0.68 + (Math.random() - 0.5) * 50
      : (Math.random() - 0.6) * 1800
    position.set([x, ring ? y * 0.68 : y, z], 3 * i)
    colors.set(ring ? [1, 0.73, 0.36] : i % 2 ? [0.57, 0.72, 1] : [1, 0.96, 0.8], 3 * i)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const mat = new THREE.ShaderMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.OneMinusDstAlphaFactor,
    blendDstAlpha: THREE.OneFactor,
    uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
    vertexShader: `varying vec3 light; varying float fade; uniform float uTime,uPixel;
   void main(){
    vec4 view=modelViewMatrix*vec4(position,1.);
    light=color*(.58+.28*sin(position.x+uTime*.9));
    gl_Position=projectionMatrix*view;
    fade=smoothstep(.16,.28,length(gl_Position.xy)/gl_Position.w);
    gl_PointSize=clamp((1.7+sin(position.y)*.9)*uPixel*2000./(-view.z),1.,6.);
   }`,
    fragmentShader: `varying vec3 light; varying float fade;
   void main(){gl_FragColor=vec4(light,fade*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}`,
  })
  const dust = new THREE.Points(geometry, mat)
  dust.rotation.z = 0.31
  scene.add(dust)
  const texture = new THREE.TextureLoader().load(
    art('sol'),
    () => {
      sphere.visible = true
    },
    undefined,
    fail,
  )
  const surface = new THREE.ShaderMaterial({
    uniforms: { map: { value: texture }, uTime: { value: 0 } },
    vertexShader: `varying vec3 n;
   void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 n;
   uniform float uTime; uniform sampler2D map;
   void main(){
    vec3 norm=normalize(n);
    float a=uTime*.013;
    vec2 uv=mat2(cos(a),sin(a),-sin(a),cos(a))*norm.xy*.326+vec2(.48,.523);
    vec3 c=texture2D(map,uv).rgb;
    float limb=pow(1.-max(0.,norm.z),2.);
    float heat=.1+.035*sin(uTime+norm.y*12.);
    gl_FragColor=vec4(c*vec3(1.22,1.24,1.22)+vec3(.06,heat,.14)+limb*vec3(.35,.3,.14),1.);
   }`,
  })
  const ball = new THREE.SphereGeometry(1, low ? 32 : 64, 32)
  const sphere = new THREE.Mesh(ball, surface)
  sphere.visible = false
  scene.add(sphere)
  const resize = () => {
    const size = host.offsetWidth
    renderer.setPixelRatio(Math.min(devicePixelRatio, dpr, (low ? 1200 : 2048) / size))
    sphere.scale.setScalar(((490 * get('.sun').offsetWidth) / get('#space').offsetWidth) * 0.66)
    renderer.setSize(size, size, false)
    mat.uniforms.uPixel.value = (size / 1300) * renderer.getPixelRatio()
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  let last = 0,
    frame = 0,
    paused = false,
    dead = false
  const target = new THREE.Vector2()
  const pointer = (e: PointerEvent) => {
    target.set((e.clientX / innerWidth - 0.5) * 145, (0.5 - e.clientY / innerHeight) * 110)
  }
  function render(now: number) {
    if (dead || paused || document.hidden) return
    frame = requestAnimationFrame(render)
    if (now - last < 1000 / fps - 1) return
    last = now
    cam.position.set(
      THREE.MathUtils.lerp(cam.position.x, target.x, 0.04),
      THREE.MathUtils.lerp(cam.position.y, target.y, 0.04),
      distance,
    )
    cam.lookAt(0, 0, 0)
    dust.rotation.y = now * 0.000022
    surface.uniforms.uTime.value = mat.uniforms.uTime.value = now * 0.001
    renderer.render(scene, cam)
  }
  const restart = () => {
    cancelAnimationFrame(frame)
    render(performance.now())
  }
  document.addEventListener('visibilitychange', restart)
  window.addEventListener('pointermove', pointer)
  canvas.addEventListener('webglcontextlost', fail)
  restart()
  return {
    pause(value: boolean) {
      paused = value
      restart()
    },
    destroy() {
      dead = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', restart)
      window.removeEventListener('pointermove', pointer)
      canvas.removeEventListener('webglcontextlost', fail)
      for (const part of [geometry, mat, texture, surface, ball, renderer]) part.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
