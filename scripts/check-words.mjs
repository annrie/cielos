// 部品の t('…') と、library/words.php の一覧が過不足なく一致するかを調べる。
// wp i18n make-pot は .vue と .ts を読めないので、文は PHP に置いてある。書き忘れると、訳があっても英語のまま出る

import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8')
const plain = text => text.replace(/\\(.)/g, '$1')
const problems = []

/** ファイルと、そこから読み込むファイルにある t('…') */
function wordsIn(file, seen = new Set()) {
  if (seen.has(file))
    return []
  seen.add(file)
  const code = read(file)
  const found = []
  // 訳を出す t を受け取っているファイルだけを見る
  const isUser = /\bconst t = wordsOf\(|\bt: Translate\b/.test(code)
  for (const [, quoted] of (isUser ? code : '').matchAll(/(?<![\w$.])t\((?:'((?:[^'\\]|\\.)+)')?/g)) {
    if (quoted === undefined)
      problems.push(`${file}: t( ) には、文を引用符 ' ' で直接書いてください`)
    else
      found.push(plain(quoted))
  }
  for (const [, to] of code.matchAll(/from '(\.[^']+)'/g)) {
    const next = path.join(path.dirname(file), to)
    const hit = [next, `${next}.ts`].find(name => /\.(?:ts|vue)$/.test(name) && fs.existsSync(path.join(ROOT, name)))
    if (hit)
      found.push(...wordsIn(hit, seen))
  }
  return found
}

/** PHP の配列にある '英語' => __( '英語', 'cielos' ) */
function listed(php, name) {
  const words = []
  for (const line of php.split('\n').filter(line => line.includes('=>'))) {
    const [, key, source] = line.match(/^\s*'((?:[^'\\]|\\.)+)' => _[_x]\( '((?:[^'\\]|\\.)+)', (?:'[^']+', )?'cielos' \),$/) ?? []
    if (!key || key !== source)
      problems.push(`library/words.php の ${name}: 左右の英語が違うか、書き方が違います: ${line.trim()}`)
    else
      words.push(plain(key))
  }
  return words
}

function compare(name, used, given) {
  for (const word of new Set(used)) {
    if (!given.includes(word))
      problems.push(`${name}: library/words.php にありません: ${word}`)
  }
  for (const word of given) {
    if (!used.includes(word))
      problems.push(`${name}: 部品で使っていません: ${word}`)
  }
  if (new Set(given).size !== given.length)
    problems.push(`${name}: library/words.php に同じ文が2つあります`)
  return given.length
}

const main = read('src/main.ts')
const fileOf = component => `src/${main.match(new RegExp(`import ${component} from '\\./([^']+)'`))[1]}`
const php = read('library/words.php')
const [heroPart, sitePart] = php.split('function cielos_site_words')

const heroes = [...main.match(/heroComponentMap[^{]*\{([^}]+)\}/)[1].matchAll(/'([\w-]+)': (\w+)/g)]
const lists = Object.fromEntries([...heroPart.matchAll(/^ {8}'([\w-]+)' => array\(\n(.*?)^ {8}\),$/gms)].map(([, type, body]) => [type, listed(body, type)]))
let count = 0
for (const [, type, component] of heroes)
  count += compare(type, wordsIn(fileOf(component)), lists[type] ?? [])
for (const type of Object.keys(lists)) {
  if (!heroes.some(([, name]) => name === type))
    problems.push(`library/words.php の ${type}: src/main.ts に無い種類です`)
}

const site = ['BackToTop', 'PostList', 'Pagination', 'CommentPagination'].flatMap(component => wordsIn(fileOf(component)))
count += compare('ヒーローのほか', site, listed(sitePart.match(/cielos_translated_words\( array\(\n(.*?)^ {4}\) \);$/ms)[1], 'ヒーローのほか'))

if (!heroes.length || !count)
  problems.push('調べる文が1つも見つかりません。この検査の読み取りを見直してください')
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`部品の文 ${count}件が、library/words.php と一致しています（ヒーロー ${heroes.length}種類とその他）`)
