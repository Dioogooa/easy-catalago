import { createElement } from 'react'

// O servidor do ensaio serve os WebP locais sem o otimizador de imagens do Next.
export default function Image({src,alt,width,height,className}) {
  return createElement('img',{src,alt,width,height,className})
}
