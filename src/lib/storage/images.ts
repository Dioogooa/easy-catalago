import sharp from 'sharp'
import { randomUUID } from 'node:crypto'
import { MAX_IMAGE_SIZE_BYTES } from './index'

export class InputError extends Error {}

export async function image(file:FormDataEntryValue|null,storeId:string) {
  if (file===null || (file instanceof File && !file.name && !file.size)) return null
  if (!(file instanceof File) || !file.size || file.size>MAX_IMAGE_SIZE_BYTES) {
    throw new InputError('Escolha uma imagem de até 5 MB.')
  }
  try {
    const bytes = Buffer.from(await file.arrayBuffer())
    const type = bytes.subarray(0,3).equals(Buffer.from('ffd8ff','hex')) ? 'jpeg'
      : bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) ? 'png'
      : bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP' ? 'webp' : null
    if (!type || file.type !== 'image/'+type) throw new Error()
    const source = sharp(bytes,{limitInputPixels:24000000,failOn:'warning'})
    const meta = await source.metadata()
    if (meta.format!==type || (meta.pages??1)>1) throw new Error()
    const result = await source.rotate().resize(1600,1600,{fit:'inside',withoutEnlargement:true})
      .webp({quality:85}).toBuffer()
    return {key:randomUUID(),storeId,body:new Uint8Array(result)}
  } catch {
    throw new InputError('Use uma foto JPG, PNG ou WebP válida, de até 24 megapixels.')
  }
}
