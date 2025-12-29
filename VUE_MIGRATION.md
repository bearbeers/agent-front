# React 到 Vue 迁移说明

## 已完成的转换

### 1. 配置文件
- ✅ `package.json` - 已替换 React 依赖为 Vue 3
- ✅ `vite.config.ts` - 已更新为 Vue 插件
- ✅ `tsconfig.json` - 已更新 JSX 配置为 `preserve`
- ✅ `index.html` - 已更新入口点
- ✅ `src/main.ts` - 已创建 Vue 入口文件
- ✅ `src/shims-vue.d.ts` - 已创建 Vue 类型声明

### 2. 核心组件
- ✅ `App.vue` - 主应用组件
- ✅ `Sidebar.vue` - 侧边栏导航组件
- ✅ `RatingPage.vue` - 评分页面组件

### 3. 待转换组件
以下组件需要从 React (.tsx) 转换为 Vue (.vue):
- ⏳ `MainContent.tsx` → `MainContent.vue`
- ⏳ `AIPanel.tsx` → `AIPanel.vue`
- ⏳ `WorkOrderList.tsx` → `WorkOrderList.vue`
- ⏳ `DispatchPage.tsx` → `DispatchPage.vue`
- ⏳ `RatingWorkOrderList.tsx` → `RatingWorkOrderList.vue`
- ⏳ `ScoredWorkOrderList.tsx` → `ScoredWorkOrderList.vue`
- ⏳ `HotspotRanking.tsx` → `HotspotRanking.vue`

## 转换要点

### React → Vue 语法对照

1. **组件定义**
   - React: `const Component: React.FC<Props> = ({ prop }) => { ... }`
   - Vue: `<script setup lang="ts">` + `defineProps<Props>()`

2. **状态管理**
   - React: `const [state, setState] = useState(initial)`
   - Vue: `const state = ref(initial)`

3. **生命周期**
   - React: `useEffect(() => { ... }, [deps])`
   - Vue: `onMounted(() => { ... })` / `watch(() => dep, () => { ... })`

4. **事件处理**
   - React: `onClick={handler}`
   - Vue: `@click="handler"`

5. **条件渲染**
   - React: `{condition && <div>...</div>}`
   - Vue: `<div v-if="condition">...</div>`

6. **列表渲染**
   - React: `{items.map(item => <div key={item.id}>...</div>)}`
   - Vue: `<div v-for="item in items" :key="item.id">...</div>`

7. **计算属性**
   - React: `useMemo(() => { ... }, [deps])`
   - Vue: `const computed = computed(() => { ... })`

8. **Props 传递**
   - React: `<Component prop={value} />`
   - Vue: `<Component :prop="value" />`

9. **事件发射**
   - React: `onChange(value)`
   - Vue: `emit('change', value)`

## 下一步操作

1. 安装依赖: `npm install`
2. 转换剩余组件（参考已转换的组件）
3. 测试应用功能
4. 删除旧的 `.tsx` 文件

## 注意事项

- Vue 3 使用 Composition API (setup script)
- 所有组件使用 `<script setup lang="ts">` 语法
- 保持 Tailwind CSS 类名不变
- API 服务层 (`src/services/api.ts`) 无需修改
- 配置文件 (`src/config/api.ts`) 无需修改

