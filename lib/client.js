window.__ModuleLoader__.load({id:"dsh-trade-flow",factory:require=>{var module={exports:{}};var exports=module.exports;var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/.pnpm/use-sync-external-store@1.7.0_react@19.3.1/node_modules/use-sync-external-store/cjs/use-sync-external-store-shim.development.js
var require_use_sync_external_store_shim_development = __commonJS({
  "node_modules/.pnpm/use-sync-external-store@1.7.0_react@19.3.1/node_modules/use-sync-external-store/cjs/use-sync-external-store-shim.development.js"(exports) {
    "use strict";
    (function() {
      function is(x, y) {
        return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
      }
      function useSyncExternalStore$2(subscribe, getSnapshot) {
        didWarnOld18Alpha || void 0 === React.startTransition || (didWarnOld18Alpha = true, console.error(
          "You are using an outdated, pre-release alpha of React 18 that does not support useSyncExternalStore. The use-sync-external-store shim will not work correctly. Upgrade to a newer pre-release."
        ));
        var value2 = getSnapshot();
        if (!didWarnUncachedGetSnapshot) {
          var cachedValue = getSnapshot();
          objectIs(value2, cachedValue) || (console.error(
            "The result of getSnapshot should be cached to avoid an infinite loop"
          ), didWarnUncachedGetSnapshot = true);
        }
        cachedValue = useState13({
          inst: { value: value2, getSnapshot }
        });
        var inst = cachedValue[0].inst, forceUpdate = cachedValue[1];
        useLayoutEffect2(
          function() {
            inst.value = value2;
            inst.getSnapshot = getSnapshot;
            checkIfSnapshotChanged(inst) && forceUpdate({ inst });
          },
          [subscribe, value2, getSnapshot]
        );
        useEffect12(
          function() {
            checkIfSnapshotChanged(inst) && forceUpdate({ inst });
            return subscribe(function() {
              checkIfSnapshotChanged(inst) && forceUpdate({ inst });
            });
          },
          [subscribe]
        );
        useDebugValue2(value2);
        return value2;
      }
      function checkIfSnapshotChanged(inst) {
        var latestGetSnapshot = inst.getSnapshot;
        inst = inst.value;
        try {
          var nextValue = latestGetSnapshot();
          return !objectIs(inst, nextValue);
        } catch (error) {
          return true;
        }
      }
      function useSyncExternalStore$1(subscribe, getSnapshot) {
        return getSnapshot();
      }
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
      var React = require("react"), objectIs = "function" === typeof Object.is ? Object.is : is, useState13 = React.useState, useEffect12 = React.useEffect, useLayoutEffect2 = React.useLayoutEffect, useDebugValue2 = React.useDebugValue, didWarnOld18Alpha = false, didWarnUncachedGetSnapshot = false, shim = "undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement ? useSyncExternalStore$1 : useSyncExternalStore$2;
      exports.useSyncExternalStore = void 0 !== React.useSyncExternalStore ? React.useSyncExternalStore : shim;
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
    })();
  }
});

// node_modules/.pnpm/use-sync-external-store@1.7.0_react@19.3.1/node_modules/use-sync-external-store/shim/index.js
var require_shim = __commonJS({
  "node_modules/.pnpm/use-sync-external-store@1.7.0_react@19.3.1/node_modules/use-sync-external-store/shim/index.js"(exports, module2) {
    "use strict";
    if (false) {
      module2.exports = null;
    } else {
      module2.exports = require_use_sync_external_store_shim_development();
    }
  }
});

// node_modules/.pnpm/use-sync-external-store@1.7.0_react@19.3.1/node_modules/use-sync-external-store/cjs/use-sync-external-store-shim/with-selector.development.js
var require_with_selector_development = __commonJS({
  "node_modules/.pnpm/use-sync-external-store@1.7.0_react@19.3.1/node_modules/use-sync-external-store/cjs/use-sync-external-store-shim/with-selector.development.js"(exports) {
    "use strict";
    (function() {
      function is(x, y) {
        return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
      }
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
      var React = require("react"), shim = require_shim(), objectIs = "function" === typeof Object.is ? Object.is : is, useSyncExternalStore = shim.useSyncExternalStore, useRef7 = React.useRef, useEffect12 = React.useEffect, useMemo8 = React.useMemo, useDebugValue2 = React.useDebugValue;
      exports.useSyncExternalStoreWithSelector = function(subscribe, getSnapshot, getServerSnapshot, selector2, isEqual) {
        var instRef = useRef7(null);
        if (null === instRef.current) {
          var inst = { hasValue: false, value: null };
          instRef.current = inst;
        } else inst = instRef.current;
        instRef = useMemo8(
          function() {
            function memoizedSelector(nextSnapshot) {
              if (!hasMemo) {
                hasMemo = true;
                memoizedSnapshot = nextSnapshot;
                nextSnapshot = selector2(nextSnapshot);
                if (void 0 !== isEqual && inst.hasValue) {
                  var currentSelection = inst.value;
                  if (isEqual(currentSelection, nextSnapshot))
                    return memoizedSelection = currentSelection;
                }
                return memoizedSelection = nextSnapshot;
              }
              currentSelection = memoizedSelection;
              if (objectIs(memoizedSnapshot, nextSnapshot))
                return currentSelection;
              var nextSelection = selector2(nextSnapshot);
              if (void 0 !== isEqual && isEqual(currentSelection, nextSelection))
                return memoizedSnapshot = nextSnapshot, currentSelection;
              memoizedSnapshot = nextSnapshot;
              return memoizedSelection = nextSelection;
            }
            var hasMemo = false, memoizedSnapshot, memoizedSelection, maybeGetServerSnapshot = void 0 === getServerSnapshot ? null : getServerSnapshot;
            return [
              function() {
                return memoizedSelector(getSnapshot());
              },
              null === maybeGetServerSnapshot ? void 0 : function() {
                return memoizedSelector(maybeGetServerSnapshot());
              }
            ];
          },
          [getSnapshot, getServerSnapshot, selector2, isEqual]
        );
        var value2 = useSyncExternalStore(subscribe, instRef[0], instRef[1]);
        useEffect12(
          function() {
            inst.hasValue = true;
            inst.value = value2;
          },
          [value2]
        );
        useDebugValue2(value2);
        return value2;
      };
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
    })();
  }
});

// node_modules/.pnpm/use-sync-external-store@1.7.0_react@19.3.1/node_modules/use-sync-external-store/shim/with-selector.js
var require_with_selector = __commonJS({
  "node_modules/.pnpm/use-sync-external-store@1.7.0_react@19.3.1/node_modules/use-sync-external-store/shim/with-selector.js"(exports, module2) {
    "use strict";
    if (false) {
      module2.exports = null;
    } else {
      module2.exports = require_with_selector_development();
    }
  }
});

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);

// src/client/StudioPage.tsx
var import_react17 = require("react");

// node_modules/.pnpm/@xyflow+react@12.12.1_@type_f54d90f083e8447cdba196744058da7a/node_modules/@xyflow/react/dist/esm/index.js
var import_jsx_runtime = require("react/jsx-runtime");
var import_react2 = require("react");

// node_modules/.pnpm/classcat@5.0.5/node_modules/classcat/index.js
function cc(names) {
  if (typeof names === "string" || typeof names === "number") return "" + names;
  let out = "";
  if (Array.isArray(names)) {
    for (let i = 0, tmp; i < names.length; i++) {
      if ((tmp = cc(names[i])) !== "") {
        out += (out && " ") + tmp;
      }
    }
  } else {
    for (let k in names) {
      if (names[k]) out += (out && " ") + k;
    }
  }
  return out;
}

// node_modules/.pnpm/d3-dispatch@3.0.2/node_modules/d3-dispatch/dist/d3-dispatch.mjs
var noop = { value: () => {
} };
function dispatch() {
  for (var i = 0, n = arguments.length, _ = {}, t; i < n; ++i) {
    if (!(t = arguments[i] + "") || t in _ || /[\s.]/.test(t)) throw new Error("illegal type: " + t);
    _[t] = [];
  }
  return new Dispatch(_);
}
function Dispatch(_) {
  this._ = _;
}
function parseTypenames(typenames, types) {
  return typenames.trim().split(/^|\s+/).map(function(t) {
    var name2 = "", i = t.indexOf(".");
    if (i >= 0) name2 = t.slice(i + 1), t = t.slice(0, i);
    if (t && !types.hasOwnProperty(t)) throw new Error("unknown type: " + t);
    return { type: t, name: name2 };
  });
}
Dispatch.prototype = dispatch.prototype = {
  constructor: Dispatch,
  on: function(typename, callback) {
    var _ = this._, T = parseTypenames(typename + "", _), t, i = -1, n = T.length;
    if (arguments.length < 2) {
      while (++i < n) if ((t = (typename = T[i]).type) && (t = get(_[t], typename.name))) return t;
      return;
    }
    if (callback != null && typeof callback !== "function") throw new Error("invalid callback: " + callback);
    while (++i < n) {
      if (t = (typename = T[i]).type) _[t] = set(_[t], typename.name, callback);
      else if (callback == null) for (t in _) _[t] = set(_[t], typename.name, null);
    }
    return this;
  },
  copy: function() {
    var copy = {}, _ = this._;
    for (var t in _) copy[t] = _[t].slice();
    return new Dispatch(copy);
  },
  call: function(type, that) {
    if ((n = arguments.length - 2) > 0) for (var args = new Array(n), i = 0, n, t; i < n; ++i) args[i] = arguments[i + 2];
    if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
    for (t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
  },
  apply: function(type, that, args) {
    if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
    for (var t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
  }
};
function get(type, name2) {
  for (var i = 0, n = type.length, c; i < n; ++i) {
    if ((c = type[i]).name === name2) {
      return c.value;
    }
  }
}
function set(type, name2, callback) {
  for (var i = 0, n = type.length; i < n; ++i) {
    if (type[i].name === name2) {
      type[i] = noop, type = type.slice(0, i).concat(type.slice(i + 1));
      break;
    }
  }
  if (callback != null) type.push({ name: name2, value: callback });
  return type;
}

// node_modules/.pnpm/d3-selection@3.0.1/node_modules/d3-selection/dist/d3-selection.mjs
var xhtml = "http://www.w3.org/1999/xhtml";
var namespaces = {
  svg: "http://www.w3.org/2000/svg",
  xhtml,
  xlink: "http://www.w3.org/1999/xlink",
  xml: "http://www.w3.org/XML/1998/namespace",
  xmlns: "http://www.w3.org/2000/xmlns/"
};
function namespace(name2) {
  var prefix = name2 += "", i = prefix.indexOf(":");
  if (i >= 0 && (prefix = name2.slice(0, i)) !== "xmlns") name2 = name2.slice(i + 1);
  return namespaces.hasOwnProperty(prefix) ? { space: namespaces[prefix], local: name2 } : name2;
}
function creatorInherit(name2) {
  return function() {
    var document2 = this.ownerDocument, uri = this.namespaceURI;
    return uri === xhtml && document2.documentElement.namespaceURI === xhtml ? document2.createElement(name2) : document2.createElementNS(uri, name2);
  };
}
function creatorFixed(fullname) {
  return function() {
    return this.ownerDocument.createElementNS(fullname.space, fullname.local);
  };
}
function creator(name2) {
  var fullname = namespace(name2);
  return (fullname.local ? creatorFixed : creatorInherit)(fullname);
}
function none() {
}
function selector(selector2) {
  return selector2 == null ? none : function() {
    return this.querySelector(selector2);
  };
}
function selection_select(select2) {
  if (typeof select2 !== "function") select2 = selector(select2);
  for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
    for (var group = groups[j], n = group.length, subgroup = subgroups[j] = new Array(n), node, subnode, i = 0; i < n; ++i) {
      if ((node = group[i]) && (subnode = select2.call(node, node.__data__, i, group))) {
        if ("__data__" in node) subnode.__data__ = node.__data__;
        subgroup[i] = subnode;
      }
    }
  }
  return new Selection(subgroups, this._parents);
}
function array(x) {
  return x == null ? [] : Array.isArray(x) ? x : Array.from(x);
}
function empty() {
  return [];
}
function selectorAll(selector2) {
  return selector2 == null ? empty : function() {
    return this.querySelectorAll(selector2);
  };
}
function arrayAll(select2) {
  return function() {
    return array(select2.apply(this, arguments));
  };
}
function selection_selectAll(select2) {
  if (typeof select2 === "function") select2 = arrayAll(select2);
  else select2 = selectorAll(select2);
  for (var groups = this._groups, m = groups.length, subgroups = [], parents = [], j = 0; j < m; ++j) {
    for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) {
      if (node = group[i]) {
        subgroups.push(select2.call(node, node.__data__, i, group));
        parents.push(node);
      }
    }
  }
  return new Selection(subgroups, parents);
}
function matcher(selector2) {
  return function() {
    return this.matches(selector2);
  };
}
function childMatcher(selector2) {
  return function(node) {
    return node.matches(selector2);
  };
}
var find = Array.prototype.find;
function childFind(match) {
  return function() {
    return find.call(this.children, match);
  };
}
function childFirst() {
  return this.firstElementChild;
}
function selection_selectChild(match) {
  return this.select(match == null ? childFirst : childFind(typeof match === "function" ? match : childMatcher(match)));
}
var filter = Array.prototype.filter;
function children() {
  return Array.from(this.children);
}
function childrenFilter(match) {
  return function() {
    return filter.call(this.children, match);
  };
}
function selection_selectChildren(match) {
  return this.selectAll(match == null ? children : childrenFilter(typeof match === "function" ? match : childMatcher(match)));
}
function selection_filter(match) {
  if (typeof match !== "function") match = matcher(match);
  for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
    for (var group = groups[j], n = group.length, subgroup = subgroups[j] = [], node, i = 0; i < n; ++i) {
      if ((node = group[i]) && match.call(node, node.__data__, i, group)) {
        subgroup.push(node);
      }
    }
  }
  return new Selection(subgroups, this._parents);
}
function sparse(update) {
  return new Array(update.length);
}
function selection_enter() {
  return new Selection(this._enter || this._groups.map(sparse), this._parents);
}
function EnterNode(parent, datum2) {
  this.ownerDocument = parent.ownerDocument;
  this.namespaceURI = parent.namespaceURI;
  this._next = null;
  this._parent = parent;
  this.__data__ = datum2;
}
EnterNode.prototype = {
  constructor: EnterNode,
  appendChild: function(child) {
    return this._parent.insertBefore(child, this._next);
  },
  insertBefore: function(child, next) {
    return this._parent.insertBefore(child, next);
  },
  querySelector: function(selector2) {
    return this._parent.querySelector(selector2);
  },
  querySelectorAll: function(selector2) {
    return this._parent.querySelectorAll(selector2);
  }
};
function constant(x) {
  return function() {
    return x;
  };
}
function bindIndex(parent, group, enter, update, exit, data) {
  var i = 0, node, groupLength = group.length, dataLength = data.length;
  for (; i < dataLength; ++i) {
    if (node = group[i]) {
      node.__data__ = data[i];
      update[i] = node;
    } else {
      enter[i] = new EnterNode(parent, data[i]);
    }
  }
  for (; i < groupLength; ++i) {
    if (node = group[i]) {
      exit[i] = node;
    }
  }
}
function bindKey(parent, group, enter, update, exit, data, key) {
  var i, node, nodeByKeyValue = /* @__PURE__ */ new Map(), groupLength = group.length, dataLength = data.length, keyValues = new Array(groupLength), keyValue;
  for (i = 0; i < groupLength; ++i) {
    if (node = group[i]) {
      keyValues[i] = keyValue = key.call(node, node.__data__, i, group) + "";
      if (nodeByKeyValue.has(keyValue)) {
        exit[i] = node;
      } else {
        nodeByKeyValue.set(keyValue, node);
      }
    }
  }
  for (i = 0; i < dataLength; ++i) {
    keyValue = key.call(parent, data[i], i, data) + "";
    if (node = nodeByKeyValue.get(keyValue)) {
      update[i] = node;
      node.__data__ = data[i];
      nodeByKeyValue.delete(keyValue);
    } else {
      enter[i] = new EnterNode(parent, data[i]);
    }
  }
  for (i = 0; i < groupLength; ++i) {
    if ((node = group[i]) && nodeByKeyValue.get(keyValues[i]) === node) {
      exit[i] = node;
    }
  }
}
function datum(node) {
  return node.__data__;
}
function selection_data(value2, key) {
  if (!arguments.length) return Array.from(this, datum);
  var bind = key ? bindKey : bindIndex, parents = this._parents, groups = this._groups;
  if (typeof value2 !== "function") value2 = constant(value2);
  for (var m = groups.length, update = new Array(m), enter = new Array(m), exit = new Array(m), j = 0; j < m; ++j) {
    var parent = parents[j], group = groups[j], groupLength = group.length, data = arraylike(value2.call(parent, parent && parent.__data__, j, parents)), dataLength = data.length, enterGroup = enter[j] = new Array(dataLength), updateGroup = update[j] = new Array(dataLength), exitGroup = exit[j] = new Array(groupLength);
    bind(parent, group, enterGroup, updateGroup, exitGroup, data, key);
    for (var i0 = 0, i1 = 0, previous, next; i0 < dataLength; ++i0) {
      if (previous = enterGroup[i0]) {
        if (i0 >= i1) i1 = i0 + 1;
        while (!(next = updateGroup[i1]) && ++i1 < dataLength) ;
        previous._next = next || null;
      }
    }
  }
  update = new Selection(update, parents);
  update._enter = enter;
  update._exit = exit;
  return update;
}
function arraylike(data) {
  return typeof data === "object" && "length" in data ? data : Array.from(data);
}
function selection_exit() {
  return new Selection(this._exit || this._groups.map(sparse), this._parents);
}
function selection_join(onenter, onupdate, onexit) {
  var enter = this.enter(), update = this, exit = this.exit();
  if (typeof onenter === "function") {
    enter = onenter(enter);
    if (enter) enter = enter.selection();
  } else {
    enter = enter.append(onenter + "");
  }
  if (onupdate != null) {
    update = onupdate(update);
    if (update) update = update.selection();
  }
  if (onexit == null) exit.remove();
  else onexit(exit);
  return enter && update ? enter.merge(update).order() : update;
}
function selection_merge(context) {
  var selection2 = context.selection ? context.selection() : context;
  for (var groups0 = this._groups, groups1 = selection2._groups, m0 = groups0.length, m1 = groups1.length, m = Math.min(m0, m1), merges = new Array(m0), j = 0; j < m; ++j) {
    for (var group0 = groups0[j], group1 = groups1[j], n = group0.length, merge = merges[j] = new Array(n), node, i = 0; i < n; ++i) {
      if (node = group0[i] || group1[i]) {
        merge[i] = node;
      }
    }
  }
  for (; j < m0; ++j) {
    merges[j] = groups0[j];
  }
  return new Selection(merges, this._parents);
}
function selection_order() {
  for (var groups = this._groups, j = -1, m = groups.length; ++j < m; ) {
    for (var group = groups[j], i = group.length - 1, next = group[i], node; --i >= 0; ) {
      if (node = group[i]) {
        if (next && node.compareDocumentPosition(next) ^ 4) next.parentNode.insertBefore(node, next);
        next = node;
      }
    }
  }
  return this;
}
function selection_sort(compare) {
  if (!compare) compare = ascending;
  function compareNode(a, b) {
    return a && b ? compare(a.__data__, b.__data__) : !a - !b;
  }
  for (var groups = this._groups, m = groups.length, sortgroups = new Array(m), j = 0; j < m; ++j) {
    for (var group = groups[j], n = group.length, sortgroup = sortgroups[j] = new Array(n), node, i = 0; i < n; ++i) {
      if (node = group[i]) {
        sortgroup[i] = node;
      }
    }
    sortgroup.sort(compareNode);
  }
  return new Selection(sortgroups, this._parents).order();
}
function ascending(a, b) {
  return a < b ? -1 : a > b ? 1 : a >= b ? 0 : NaN;
}
function selection_call() {
  var callback = arguments[0];
  arguments[0] = this;
  callback.apply(null, arguments);
  return this;
}
function selection_nodes() {
  return Array.from(this);
}
function selection_node() {
  for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) {
    for (var group = groups[j], i = 0, n = group.length; i < n; ++i) {
      var node = group[i];
      if (node) return node;
    }
  }
  return null;
}
function selection_size() {
  let size = 0;
  for (const node of this) ++size;
  return size;
}
function selection_empty() {
  return !this.node();
}
function selection_each(callback) {
  for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) {
    for (var group = groups[j], i = 0, n = group.length, node; i < n; ++i) {
      if (node = group[i]) callback.call(node, node.__data__, i, group);
    }
  }
  return this;
}
function attrRemove(name2) {
  return function() {
    this.removeAttribute(name2);
  };
}
function attrRemoveNS(fullname) {
  return function() {
    this.removeAttributeNS(fullname.space, fullname.local);
  };
}
function attrConstant(name2, value2) {
  return function() {
    this.setAttribute(name2, value2);
  };
}
function attrConstantNS(fullname, value2) {
  return function() {
    this.setAttributeNS(fullname.space, fullname.local, value2);
  };
}
function attrFunction(name2, value2) {
  return function() {
    var v = value2.apply(this, arguments);
    if (v == null) this.removeAttribute(name2);
    else this.setAttribute(name2, v);
  };
}
function attrFunctionNS(fullname, value2) {
  return function() {
    var v = value2.apply(this, arguments);
    if (v == null) this.removeAttributeNS(fullname.space, fullname.local);
    else this.setAttributeNS(fullname.space, fullname.local, v);
  };
}
function selection_attr(name2, value2) {
  var fullname = namespace(name2);
  if (arguments.length < 2) {
    var node = this.node();
    return fullname.local ? node.getAttributeNS(fullname.space, fullname.local) : node.getAttribute(fullname);
  }
  return this.each((value2 == null ? fullname.local ? attrRemoveNS : attrRemove : typeof value2 === "function" ? fullname.local ? attrFunctionNS : attrFunction : fullname.local ? attrConstantNS : attrConstant)(fullname, value2));
}
function defaultView(node) {
  return node.ownerDocument && node.ownerDocument.defaultView || node.document && node || node.defaultView;
}
function styleRemove(name2) {
  return function() {
    this.style.removeProperty(name2);
  };
}
function styleConstant(name2, value2, priority) {
  return function() {
    this.style.setProperty(name2, value2, priority);
  };
}
function styleFunction(name2, value2, priority) {
  return function() {
    var v = value2.apply(this, arguments);
    if (v == null) this.style.removeProperty(name2);
    else this.style.setProperty(name2, v, priority);
  };
}
function selection_style(name2, value2, priority) {
  return arguments.length > 1 ? this.each((value2 == null ? styleRemove : typeof value2 === "function" ? styleFunction : styleConstant)(name2, value2, priority == null ? "" : priority)) : styleValue(this.node(), name2);
}
function styleValue(node, name2) {
  return node.style.getPropertyValue(name2) || defaultView(node).getComputedStyle(node, null).getPropertyValue(name2);
}
function propertyRemove(name2) {
  return function() {
    delete this[name2];
  };
}
function propertyConstant(name2, value2) {
  return function() {
    this[name2] = value2;
  };
}
function propertyFunction(name2, value2) {
  return function() {
    var v = value2.apply(this, arguments);
    if (v == null) delete this[name2];
    else this[name2] = v;
  };
}
function selection_property(name2, value2) {
  return arguments.length > 1 ? this.each((value2 == null ? propertyRemove : typeof value2 === "function" ? propertyFunction : propertyConstant)(name2, value2)) : this.node()[name2];
}
function classArray(string2) {
  return string2.trim().split(/^|\s+/);
}
function classList(node) {
  return node.classList || new ClassList(node);
}
function ClassList(node) {
  this._node = node;
  this._names = classArray(node.getAttribute("class") || "");
}
ClassList.prototype = {
  add: function(name2) {
    var i = this._names.indexOf(name2);
    if (i < 0) {
      this._names.push(name2);
      this._node.setAttribute("class", this._names.join(" "));
    }
  },
  remove: function(name2) {
    var i = this._names.indexOf(name2);
    if (i >= 0) {
      this._names.splice(i, 1);
      this._node.setAttribute("class", this._names.join(" "));
    }
  },
  contains: function(name2) {
    return this._names.indexOf(name2) >= 0;
  }
};
function classedAdd(node, names) {
  var list = classList(node), i = -1, n = names.length;
  while (++i < n) list.add(names[i]);
}
function classedRemove(node, names) {
  var list = classList(node), i = -1, n = names.length;
  while (++i < n) list.remove(names[i]);
}
function classedTrue(names) {
  return function() {
    classedAdd(this, names);
  };
}
function classedFalse(names) {
  return function() {
    classedRemove(this, names);
  };
}
function classedFunction(names, value2) {
  return function() {
    (value2.apply(this, arguments) ? classedAdd : classedRemove)(this, names);
  };
}
function selection_classed(name2, value2) {
  var names = classArray(name2 + "");
  if (arguments.length < 2) {
    var list = classList(this.node()), i = -1, n = names.length;
    while (++i < n) if (!list.contains(names[i])) return false;
    return true;
  }
  return this.each((typeof value2 === "function" ? classedFunction : value2 ? classedTrue : classedFalse)(names, value2));
}
function textRemove() {
  this.textContent = "";
}
function textConstant(value2) {
  return function() {
    this.textContent = value2;
  };
}
function textFunction(value2) {
  return function() {
    var v = value2.apply(this, arguments);
    this.textContent = v == null ? "" : v;
  };
}
function selection_text(value2) {
  return arguments.length ? this.each(value2 == null ? textRemove : (typeof value2 === "function" ? textFunction : textConstant)(value2)) : this.node().textContent;
}
function htmlRemove() {
  this.innerHTML = "";
}
function htmlConstant(value2) {
  return function() {
    this.innerHTML = value2;
  };
}
function htmlFunction(value2) {
  return function() {
    var v = value2.apply(this, arguments);
    this.innerHTML = v == null ? "" : v;
  };
}
function selection_html(value2) {
  return arguments.length ? this.each(value2 == null ? htmlRemove : (typeof value2 === "function" ? htmlFunction : htmlConstant)(value2)) : this.node().innerHTML;
}
function raise() {
  if (this.nextSibling) this.parentNode.appendChild(this);
}
function selection_raise() {
  return this.each(raise);
}
function lower() {
  if (this.previousSibling) this.parentNode.insertBefore(this, this.parentNode.firstChild);
}
function selection_lower() {
  return this.each(lower);
}
function selection_append(name2) {
  var create2 = typeof name2 === "function" ? name2 : creator(name2);
  return this.select(function() {
    return this.appendChild(create2.apply(this, arguments));
  });
}
function constantNull() {
  return null;
}
function selection_insert(name2, before) {
  var create2 = typeof name2 === "function" ? name2 : creator(name2), select2 = before == null ? constantNull : typeof before === "function" ? before : selector(before);
  return this.select(function() {
    return this.insertBefore(create2.apply(this, arguments), select2.apply(this, arguments) || null);
  });
}
function remove() {
  var parent = this.parentNode;
  if (parent) parent.removeChild(this);
}
function selection_remove() {
  return this.each(remove);
}
function selection_cloneShallow() {
  var clone = this.cloneNode(false), parent = this.parentNode;
  return parent ? parent.insertBefore(clone, this.nextSibling) : clone;
}
function selection_cloneDeep() {
  var clone = this.cloneNode(true), parent = this.parentNode;
  return parent ? parent.insertBefore(clone, this.nextSibling) : clone;
}
function selection_clone(deep) {
  return this.select(deep ? selection_cloneDeep : selection_cloneShallow);
}
function selection_datum(value2) {
  return arguments.length ? this.property("__data__", value2) : this.node().__data__;
}
function contextListener(listener) {
  return function(event) {
    listener.call(this, event, this.__data__);
  };
}
function parseTypenames2(typenames) {
  return typenames.trim().split(/^|\s+/).map(function(t) {
    var name2 = "", i = t.indexOf(".");
    if (i >= 0) name2 = t.slice(i + 1), t = t.slice(0, i);
    return { type: t, name: name2 };
  });
}
function onRemove(typename) {
  return function() {
    var on = this.__on;
    if (!on) return;
    for (var j = 0, i = -1, m = on.length, o; j < m; ++j) {
      if (o = on[j], (!typename.type || o.type === typename.type) && o.name === typename.name) {
        this.removeEventListener(o.type, o.listener, o.options);
      } else {
        on[++i] = o;
      }
    }
    if (++i) on.length = i;
    else delete this.__on;
  };
}
function onAdd(typename, value2, options) {
  return function() {
    var on = this.__on, o, listener = contextListener(value2);
    if (on) for (var j = 0, m = on.length; j < m; ++j) {
      if ((o = on[j]).type === typename.type && o.name === typename.name) {
        this.removeEventListener(o.type, o.listener, o.options);
        this.addEventListener(o.type, o.listener = listener, o.options = options);
        o.value = value2;
        return;
      }
    }
    this.addEventListener(typename.type, listener, options);
    o = { type: typename.type, name: typename.name, value: value2, listener, options };
    if (!on) this.__on = [o];
    else on.push(o);
  };
}
function selection_on(typename, value2, options) {
  var typenames = parseTypenames2(typename + ""), i, n = typenames.length, t;
  if (arguments.length < 2) {
    var on = this.node().__on;
    if (on) for (var j = 0, m = on.length, o; j < m; ++j) {
      for (i = 0, o = on[j]; i < n; ++i) {
        if ((t = typenames[i]).type === o.type && t.name === o.name) {
          return o.value;
        }
      }
    }
    return;
  }
  on = value2 ? onAdd : onRemove;
  for (i = 0; i < n; ++i) this.each(on(typenames[i], value2, options));
  return this;
}
function dispatchEvent(node, type, params) {
  var window2 = defaultView(node), event = window2.CustomEvent;
  if (typeof event === "function") {
    event = new event(type, params);
  } else {
    event = window2.document.createEvent("Event");
    if (params) event.initEvent(type, params.bubbles, params.cancelable), event.detail = params.detail;
    else event.initEvent(type, false, false);
  }
  node.dispatchEvent(event);
}
function dispatchConstant(type, params) {
  return function() {
    return dispatchEvent(this, type, params);
  };
}
function dispatchFunction(type, params) {
  return function() {
    return dispatchEvent(this, type, params.apply(this, arguments));
  };
}
function selection_dispatch(type, params) {
  return this.each((typeof params === "function" ? dispatchFunction : dispatchConstant)(type, params));
}
function* selection_iterator() {
  for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) {
    for (var group = groups[j], i = 0, n = group.length, node; i < n; ++i) {
      if (node = group[i]) yield node;
    }
  }
}
var root = [null];
function Selection(groups, parents) {
  this._groups = groups;
  this._parents = parents;
}
function selection() {
  return new Selection([[document.documentElement]], root);
}
function selection_selection() {
  return this;
}
Selection.prototype = selection.prototype = {
  constructor: Selection,
  select: selection_select,
  selectAll: selection_selectAll,
  selectChild: selection_selectChild,
  selectChildren: selection_selectChildren,
  filter: selection_filter,
  data: selection_data,
  enter: selection_enter,
  exit: selection_exit,
  join: selection_join,
  merge: selection_merge,
  selection: selection_selection,
  order: selection_order,
  sort: selection_sort,
  call: selection_call,
  nodes: selection_nodes,
  node: selection_node,
  size: selection_size,
  empty: selection_empty,
  each: selection_each,
  attr: selection_attr,
  style: selection_style,
  property: selection_property,
  classed: selection_classed,
  text: selection_text,
  html: selection_html,
  raise: selection_raise,
  lower: selection_lower,
  append: selection_append,
  insert: selection_insert,
  remove: selection_remove,
  clone: selection_clone,
  datum: selection_datum,
  on: selection_on,
  dispatch: selection_dispatch,
  [Symbol.iterator]: selection_iterator
};
function select(selector2) {
  return typeof selector2 === "string" ? new Selection([[document.querySelector(selector2)]], [document.documentElement]) : new Selection([[selector2]], root);
}
var nextId = 0;
function local() {
  return new Local();
}
function Local() {
  this._ = "@" + (++nextId).toString(36);
}
Local.prototype = local.prototype = {
  constructor: Local,
  get: function(node) {
    var id2 = this._;
    while (!(id2 in node)) if (!(node = node.parentNode)) return;
    return node[id2];
  },
  set: function(node, value2) {
    return node[this._] = value2;
  },
  remove: function(node) {
    return this._ in node && delete node[this._];
  },
  toString: function() {
    return this._;
  }
};
function sourceEvent(event) {
  let sourceEvent2;
  while (sourceEvent2 = event.sourceEvent) event = sourceEvent2;
  return event;
}
function pointer(event, node) {
  event = sourceEvent(event);
  if (node === void 0) node = event.currentTarget;
  if (node) {
    var svg = node.ownerSVGElement || node;
    if (svg.createSVGPoint) {
      var point = svg.createSVGPoint();
      point.x = event.clientX, point.y = event.clientY;
      point = point.matrixTransform(node.getScreenCTM().inverse());
      return [point.x, point.y];
    }
    if (node.getBoundingClientRect) {
      var rect = node.getBoundingClientRect();
      return [event.clientX - rect.left - node.clientLeft, event.clientY - rect.top - node.clientTop];
    }
  }
  return [event.pageX, event.pageY];
}

// node_modules/.pnpm/d3-drag@3.0.1/node_modules/d3-drag/dist/d3-drag.mjs
var nonpassive = { passive: false };
var nonpassivecapture = { capture: true, passive: false };
function nopropagation(event) {
  event.stopImmediatePropagation();
}
function noevent(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
}
function nodrag(view) {
  var root2 = view.document.documentElement, selection2 = select(view).on("dragstart.drag", noevent, nonpassivecapture);
  if ("onselectstart" in root2) {
    selection2.on("selectstart.drag", noevent, nonpassivecapture);
  } else {
    root2.__noselect = root2.style.MozUserSelect;
    root2.style.MozUserSelect = "none";
  }
}
function yesdrag(view, noclick) {
  var root2 = view.document.documentElement, selection2 = select(view).on("dragstart.drag", null);
  if (noclick) {
    selection2.on("click.drag", noevent, nonpassivecapture);
    setTimeout(function() {
      selection2.on("click.drag", null);
    }, 0);
  }
  if ("onselectstart" in root2) {
    selection2.on("selectstart.drag", null);
  } else {
    root2.style.MozUserSelect = root2.__noselect;
    delete root2.__noselect;
  }
}
var constant2 = (x) => () => x;
function DragEvent(type, {
  sourceEvent: sourceEvent2,
  subject,
  target,
  identifier,
  active,
  x,
  y,
  dx,
  dy,
  dispatch: dispatch2
}) {
  Object.defineProperties(this, {
    type: { value: type, enumerable: true, configurable: true },
    sourceEvent: { value: sourceEvent2, enumerable: true, configurable: true },
    subject: { value: subject, enumerable: true, configurable: true },
    target: { value: target, enumerable: true, configurable: true },
    identifier: { value: identifier, enumerable: true, configurable: true },
    active: { value: active, enumerable: true, configurable: true },
    x: { value: x, enumerable: true, configurable: true },
    y: { value: y, enumerable: true, configurable: true },
    dx: { value: dx, enumerable: true, configurable: true },
    dy: { value: dy, enumerable: true, configurable: true },
    _: { value: dispatch2 }
  });
}
DragEvent.prototype.on = function() {
  var value2 = this._.on.apply(this._, arguments);
  return value2 === this._ ? this : value2;
};
function defaultFilter(event) {
  return !event.ctrlKey && !event.button;
}
function defaultContainer() {
  return this.parentNode;
}
function defaultSubject(event, d) {
  return d == null ? { x: event.x, y: event.y } : d;
}
function defaultTouchable() {
  return navigator.maxTouchPoints || "ontouchstart" in this;
}
function drag() {
  var filter2 = defaultFilter, container = defaultContainer, subject = defaultSubject, touchable = defaultTouchable, gestures = {}, listeners = dispatch("start", "drag", "end"), active = 0, mousedownx, mousedowny, mousemoving, touchending, clickDistance2 = 0;
  function drag2(selection2) {
    selection2.on("mousedown.drag", mousedowned).filter(touchable).on("touchstart.drag", touchstarted).on("touchmove.drag", touchmoved, nonpassive).on("touchend.drag touchcancel.drag", touchended).style("touch-action", "none").style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
  }
  function mousedowned(event, d) {
    if (touchending || !filter2.call(this, event, d)) return;
    var gesture = beforestart(this, container.call(this, event, d), event, d, "mouse");
    if (!gesture) return;
    select(event.view).on("mousemove.drag", mousemoved, nonpassivecapture).on("mouseup.drag", mouseupped, nonpassivecapture);
    nodrag(event.view);
    nopropagation(event);
    mousemoving = false;
    mousedownx = event.clientX;
    mousedowny = event.clientY;
    gesture("start", event);
  }
  function mousemoved(event) {
    noevent(event);
    if (!mousemoving) {
      var dx = event.clientX - mousedownx, dy = event.clientY - mousedowny;
      mousemoving = dx * dx + dy * dy > clickDistance2;
    }
    gestures.mouse("drag", event);
  }
  function mouseupped(event) {
    select(event.view).on("mousemove.drag mouseup.drag", null);
    yesdrag(event.view, mousemoving);
    noevent(event);
    gestures.mouse("end", event);
  }
  function touchstarted(event, d) {
    if (!filter2.call(this, event, d)) return;
    var touches = event.changedTouches, c = container.call(this, event, d), n = touches.length, i, gesture;
    for (i = 0; i < n; ++i) {
      if (gesture = beforestart(this, c, event, d, touches[i].identifier, touches[i])) {
        nopropagation(event);
        gesture("start", event, touches[i]);
      }
    }
  }
  function touchmoved(event) {
    var touches = event.changedTouches, n = touches.length, i, gesture;
    for (i = 0; i < n; ++i) {
      if (gesture = gestures[touches[i].identifier]) {
        noevent(event);
        gesture("drag", event, touches[i]);
      }
    }
  }
  function touchended(event) {
    var touches = event.changedTouches, n = touches.length, i, gesture;
    if (touchending) clearTimeout(touchending);
    touchending = setTimeout(function() {
      touchending = null;
    }, 500);
    for (i = 0; i < n; ++i) {
      if (gesture = gestures[touches[i].identifier]) {
        nopropagation(event);
        gesture("end", event, touches[i]);
      }
    }
  }
  function beforestart(that, container2, event, d, identifier, touch) {
    var dispatch2 = listeners.copy(), p = pointer(touch || event, container2), dx, dy, s;
    if ((s = subject.call(that, new DragEvent("beforestart", {
      sourceEvent: event,
      target: drag2,
      identifier,
      active,
      x: p[0],
      y: p[1],
      dx: 0,
      dy: 0,
      dispatch: dispatch2
    }), d)) == null) return;
    dx = s.x - p[0] || 0;
    dy = s.y - p[1] || 0;
    return function gesture(type, event2, touch2) {
      var p0 = p, n;
      switch (type) {
        case "start":
          gestures[identifier] = gesture, n = active++;
          break;
        case "end":
          delete gestures[identifier], --active;
        // falls through
        case "drag":
          p = pointer(touch2 || event2, container2), n = active;
          break;
      }
      dispatch2.call(
        type,
        that,
        new DragEvent(type, {
          sourceEvent: event2,
          subject: s,
          target: drag2,
          identifier,
          active: n,
          x: p[0] + dx,
          y: p[1] + dy,
          dx: p[0] - p0[0],
          dy: p[1] - p0[1],
          dispatch: dispatch2
        }),
        d
      );
    };
  }
  drag2.filter = function(_) {
    return arguments.length ? (filter2 = typeof _ === "function" ? _ : constant2(!!_), drag2) : filter2;
  };
  drag2.container = function(_) {
    return arguments.length ? (container = typeof _ === "function" ? _ : constant2(_), drag2) : container;
  };
  drag2.subject = function(_) {
    return arguments.length ? (subject = typeof _ === "function" ? _ : constant2(_), drag2) : subject;
  };
  drag2.touchable = function(_) {
    return arguments.length ? (touchable = typeof _ === "function" ? _ : constant2(!!_), drag2) : touchable;
  };
  drag2.on = function() {
    var value2 = listeners.on.apply(listeners, arguments);
    return value2 === listeners ? drag2 : value2;
  };
  drag2.clickDistance = function(_) {
    return arguments.length ? (clickDistance2 = (_ = +_) * _, drag2) : Math.sqrt(clickDistance2);
  };
  return drag2;
}

// node_modules/.pnpm/d3-color@3.1.1/node_modules/d3-color/dist/d3-color.mjs
function define(constructor, factory, prototype) {
  constructor.prototype = factory.prototype = prototype;
  prototype.constructor = constructor;
}
function extend(parent, definition) {
  var prototype = Object.create(parent.prototype);
  for (var key in definition) prototype[key] = definition[key];
  return prototype;
}
function Color() {
}
var darker = 0.7;
var brighter = 1 / darker;
var reI = "\\s*([+-]?\\d+)\\s*";
var reN = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*";
var reP = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*";
var reHex = /^#([0-9a-f]{3,8})$/;
var reRgbInteger = new RegExp(`^rgb\\(${reI},${reI},${reI}\\)$`);
var reRgbPercent = new RegExp(`^rgb\\(${reP},${reP},${reP}\\)$`);
var reRgbaInteger = new RegExp(`^rgba\\(${reI},${reI},${reI},${reN}\\)$`);
var reRgbaPercent = new RegExp(`^rgba\\(${reP},${reP},${reP},${reN}\\)$`);
var reHslPercent = new RegExp(`^hsl\\(${reN},${reP},${reP}\\)$`);
var reHslaPercent = new RegExp(`^hsla\\(${reN},${reP},${reP},${reN}\\)$`);
var named = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkgrey: 11119017,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkslategrey: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgray: 6908265,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategray: 7372944,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
};
define(Color, color, {
  copy(channels) {
    return Object.assign(new this.constructor(), this, channels);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: color_formatHex,
  // Deprecated! Use color.formatHex.
  formatHex: color_formatHex,
  formatHex8: color_formatHex8,
  formatHsl: color_formatHsl,
  formatRgb: color_formatRgb,
  toString: color_formatRgb
});
function color_formatHex() {
  return this.rgb().formatHex();
}
function color_formatHex8() {
  return this.rgb().formatHex8();
}
function color_formatHsl() {
  return hslConvert(this).formatHsl();
}
function color_formatRgb() {
  return this.rgb().formatRgb();
}
function color(format) {
  var m, l;
  format = (format + "").trim().toLowerCase();
  return (m = reHex.exec(format)) ? (l = m[1].length, m = parseInt(m[1], 16), l === 6 ? rgbn(m) : l === 3 ? new Rgb(m >> 8 & 15 | m >> 4 & 240, m >> 4 & 15 | m & 240, (m & 15) << 4 | m & 15, 1) : l === 8 ? rgba(m >> 24 & 255, m >> 16 & 255, m >> 8 & 255, (m & 255) / 255) : l === 4 ? rgba(m >> 12 & 15 | m >> 8 & 240, m >> 8 & 15 | m >> 4 & 240, m >> 4 & 15 | m & 240, ((m & 15) << 4 | m & 15) / 255) : null) : (m = reRgbInteger.exec(format)) ? new Rgb(m[1], m[2], m[3], 1) : (m = reRgbPercent.exec(format)) ? new Rgb(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, 1) : (m = reRgbaInteger.exec(format)) ? rgba(m[1], m[2], m[3], m[4]) : (m = reRgbaPercent.exec(format)) ? rgba(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, m[4]) : (m = reHslPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, 1) : (m = reHslaPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, m[4]) : named.hasOwnProperty(format) ? rgbn(named[format]) : format === "transparent" ? new Rgb(NaN, NaN, NaN, 0) : null;
}
function rgbn(n) {
  return new Rgb(n >> 16 & 255, n >> 8 & 255, n & 255, 1);
}
function rgba(r, g, b, a) {
  if (a <= 0) r = g = b = NaN;
  return new Rgb(r, g, b, a);
}
function rgbConvert(o) {
  if (!(o instanceof Color)) o = color(o);
  if (!o) return new Rgb();
  o = o.rgb();
  return new Rgb(o.r, o.g, o.b, o.opacity);
}
function rgb(r, g, b, opacity) {
  return arguments.length === 1 ? rgbConvert(r) : new Rgb(r, g, b, opacity == null ? 1 : opacity);
}
function Rgb(r, g, b, opacity) {
  this.r = +r;
  this.g = +g;
  this.b = +b;
  this.opacity = +opacity;
}
define(Rgb, rgb, extend(Color, {
  brighter(k) {
    k = k == null ? brighter : Math.pow(brighter, k);
    return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
  },
  darker(k) {
    k = k == null ? darker : Math.pow(darker, k);
    return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new Rgb(clampi(this.r), clampi(this.g), clampi(this.b), clampa(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && (-0.5 <= this.g && this.g < 255.5) && (-0.5 <= this.b && this.b < 255.5) && (0 <= this.opacity && this.opacity <= 1);
  },
  hex: rgb_formatHex,
  // Deprecated! Use color.formatHex.
  formatHex: rgb_formatHex,
  formatHex8: rgb_formatHex8,
  formatRgb: rgb_formatRgb,
  toString: rgb_formatRgb
}));
function rgb_formatHex() {
  return `#${hex(this.r)}${hex(this.g)}${hex(this.b)}`;
}
function rgb_formatHex8() {
  return `#${hex(this.r)}${hex(this.g)}${hex(this.b)}${hex((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function rgb_formatRgb() {
  const a = clampa(this.opacity);
  return `${a === 1 ? "rgb(" : "rgba("}${clampi(this.r)}, ${clampi(this.g)}, ${clampi(this.b)}${a === 1 ? ")" : `, ${a})`}`;
}
function clampa(opacity) {
  return isNaN(opacity) ? 1 : Math.max(0, Math.min(1, opacity));
}
function clampi(value2) {
  return Math.max(0, Math.min(255, Math.round(value2) || 0));
}
function hex(value2) {
  value2 = clampi(value2);
  return (value2 < 16 ? "0" : "") + value2.toString(16);
}
function hsla(h, s, l, a) {
  if (a <= 0) h = s = l = NaN;
  else if (l <= 0 || l >= 1) h = s = NaN;
  else if (s <= 0) h = NaN;
  return new Hsl(h, s, l, a);
}
function hslConvert(o) {
  if (o instanceof Hsl) return new Hsl(o.h, o.s, o.l, o.opacity);
  if (!(o instanceof Color)) o = color(o);
  if (!o) return new Hsl();
  if (o instanceof Hsl) return o;
  o = o.rgb();
  var r = o.r / 255, g = o.g / 255, b = o.b / 255, min = Math.min(r, g, b), max = Math.max(r, g, b), h = NaN, s = max - min, l = (max + min) / 2;
  if (s) {
    if (r === max) h = (g - b) / s + (g < b) * 6;
    else if (g === max) h = (b - r) / s + 2;
    else h = (r - g) / s + 4;
    s /= l < 0.5 ? max + min : 2 - max - min;
    h *= 60;
  } else {
    s = l > 0 && l < 1 ? 0 : h;
  }
  return new Hsl(h, s, l, o.opacity);
}
function hsl(h, s, l, opacity) {
  return arguments.length === 1 ? hslConvert(h) : new Hsl(h, s, l, opacity == null ? 1 : opacity);
}
function Hsl(h, s, l, opacity) {
  this.h = +h;
  this.s = +s;
  this.l = +l;
  this.opacity = +opacity;
}
define(Hsl, hsl, extend(Color, {
  brighter(k) {
    k = k == null ? brighter : Math.pow(brighter, k);
    return new Hsl(this.h, this.s, this.l * k, this.opacity);
  },
  darker(k) {
    k = k == null ? darker : Math.pow(darker, k);
    return new Hsl(this.h, this.s, this.l * k, this.opacity);
  },
  rgb() {
    var h = this.h % 360 + (this.h < 0) * 360, s = isNaN(h) || isNaN(this.s) ? 0 : this.s, l = this.l, m2 = l + (l < 0.5 ? l : 1 - l) * s, m1 = 2 * l - m2;
    return new Rgb(
      hsl2rgb(h >= 240 ? h - 240 : h + 120, m1, m2),
      hsl2rgb(h, m1, m2),
      hsl2rgb(h < 120 ? h + 240 : h - 120, m1, m2),
      this.opacity
    );
  },
  clamp() {
    return new Hsl(clamph(this.h), clampt(this.s), clampt(this.l), clampa(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && (0 <= this.l && this.l <= 1) && (0 <= this.opacity && this.opacity <= 1);
  },
  formatHsl() {
    const a = clampa(this.opacity);
    return `${a === 1 ? "hsl(" : "hsla("}${clamph(this.h)}, ${clampt(this.s) * 100}%, ${clampt(this.l) * 100}%${a === 1 ? ")" : `, ${a})`}`;
  }
}));
function clamph(value2) {
  value2 = (value2 || 0) % 360;
  return value2 < 0 ? value2 + 360 : value2;
}
function clampt(value2) {
  return Math.max(0, Math.min(1, value2 || 0));
}
function hsl2rgb(h, m1, m2) {
  return (h < 60 ? m1 + (m2 - m1) * h / 60 : h < 180 ? m2 : h < 240 ? m1 + (m2 - m1) * (240 - h) / 60 : m1) * 255;
}
var radians = Math.PI / 180;
var degrees = 180 / Math.PI;
var K = 18;
var Xn = 0.96422;
var Yn = 1;
var Zn = 0.82521;
var t0 = 4 / 29;
var t1 = 6 / 29;
var t2 = 3 * t1 * t1;
var t3 = t1 * t1 * t1;
function labConvert(o) {
  if (o instanceof Lab) return new Lab(o.l, o.a, o.b, o.opacity);
  if (o instanceof Hcl) return hcl2lab(o);
  if (!(o instanceof Rgb)) o = rgbConvert(o);
  var r = rgb2lrgb(o.r), g = rgb2lrgb(o.g), b = rgb2lrgb(o.b), y = xyz2lab((0.2225045 * r + 0.7168786 * g + 0.0606169 * b) / Yn), x, z;
  if (r === g && g === b) x = z = y;
  else {
    x = xyz2lab((0.4360747 * r + 0.3850649 * g + 0.1430804 * b) / Xn);
    z = xyz2lab((0.0139322 * r + 0.0971045 * g + 0.7141733 * b) / Zn);
  }
  return new Lab(116 * y - 16, 500 * (x - y), 200 * (y - z), o.opacity);
}
function lab(l, a, b, opacity) {
  return arguments.length === 1 ? labConvert(l) : new Lab(l, a, b, opacity == null ? 1 : opacity);
}
function Lab(l, a, b, opacity) {
  this.l = +l;
  this.a = +a;
  this.b = +b;
  this.opacity = +opacity;
}
define(Lab, lab, extend(Color, {
  brighter(k) {
    return new Lab(this.l + K * (k == null ? 1 : k), this.a, this.b, this.opacity);
  },
  darker(k) {
    return new Lab(this.l - K * (k == null ? 1 : k), this.a, this.b, this.opacity);
  },
  rgb() {
    var y = (this.l + 16) / 116, x = isNaN(this.a) ? y : y + this.a / 500, z = isNaN(this.b) ? y : y - this.b / 200;
    x = Xn * lab2xyz(x);
    y = Yn * lab2xyz(y);
    z = Zn * lab2xyz(z);
    return new Rgb(
      lrgb2rgb(3.1338561 * x - 1.6168667 * y - 0.4906146 * z),
      lrgb2rgb(-0.9787684 * x + 1.9161415 * y + 0.033454 * z),
      lrgb2rgb(0.0719453 * x - 0.2289914 * y + 1.4052427 * z),
      this.opacity
    );
  }
}));
function xyz2lab(t) {
  return t > t3 ? Math.pow(t, 1 / 3) : t / t2 + t0;
}
function lab2xyz(t) {
  return t > t1 ? t * t * t : t2 * (t - t0);
}
function lrgb2rgb(x) {
  return 255 * (x <= 31308e-7 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
}
function rgb2lrgb(x) {
  return (x /= 255) <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
}
function hclConvert(o) {
  if (o instanceof Hcl) return new Hcl(o.h, o.c, o.l, o.opacity);
  if (!(o instanceof Lab)) o = labConvert(o);
  if (o.a === 0 && o.b === 0) return new Hcl(NaN, 0 < o.l && o.l < 100 ? 0 : NaN, o.l, o.opacity);
  var h = Math.atan2(o.b, o.a) * degrees;
  return new Hcl(h < 0 ? h + 360 : h, Math.sqrt(o.a * o.a + o.b * o.b), o.l, o.opacity);
}
function hcl(h, c, l, opacity) {
  return arguments.length === 1 ? hclConvert(h) : new Hcl(h, c, l, opacity == null ? 1 : opacity);
}
function Hcl(h, c, l, opacity) {
  this.h = +h;
  this.c = +c;
  this.l = +l;
  this.opacity = +opacity;
}
function hcl2lab(o) {
  if (isNaN(o.h)) return new Lab(o.l, 0, 0, o.opacity);
  var h = o.h * radians;
  return new Lab(o.l, Math.cos(h) * o.c, Math.sin(h) * o.c, o.opacity);
}
define(Hcl, hcl, extend(Color, {
  brighter(k) {
    return new Hcl(this.h, this.c, this.l + K * (k == null ? 1 : k), this.opacity);
  },
  darker(k) {
    return new Hcl(this.h, this.c, this.l - K * (k == null ? 1 : k), this.opacity);
  },
  rgb() {
    return hcl2lab(this).rgb();
  }
}));
var A = -0.14861;
var B = 1.78277;
var C = -0.29227;
var D = -0.90649;
var E = 1.97294;
var ED = E * D;
var EB = E * B;
var BC_DA = B * C - D * A;
function cubehelixConvert(o) {
  if (o instanceof Cubehelix) return new Cubehelix(o.h, o.s, o.l, o.opacity);
  if (!(o instanceof Rgb)) o = rgbConvert(o);
  var r = o.r / 255, g = o.g / 255, b = o.b / 255, l = (BC_DA * b + ED * r - EB * g) / (BC_DA + ED - EB), bl = b - l, k = (E * (g - l) - C * bl) / D, s = Math.sqrt(k * k + bl * bl) / (E * l * (1 - l)), h = s ? Math.atan2(k, bl) * degrees - 120 : NaN;
  return new Cubehelix(h < 0 ? h + 360 : h, s, l, o.opacity);
}
function cubehelix(h, s, l, opacity) {
  return arguments.length === 1 ? cubehelixConvert(h) : new Cubehelix(h, s, l, opacity == null ? 1 : opacity);
}
function Cubehelix(h, s, l, opacity) {
  this.h = +h;
  this.s = +s;
  this.l = +l;
  this.opacity = +opacity;
}
define(Cubehelix, cubehelix, extend(Color, {
  brighter(k) {
    k = k == null ? brighter : Math.pow(brighter, k);
    return new Cubehelix(this.h, this.s, this.l * k, this.opacity);
  },
  darker(k) {
    k = k == null ? darker : Math.pow(darker, k);
    return new Cubehelix(this.h, this.s, this.l * k, this.opacity);
  },
  rgb() {
    var h = isNaN(this.h) ? 0 : (this.h + 120) * radians, l = +this.l, a = isNaN(this.s) ? 0 : this.s * l * (1 - l), cosh2 = Math.cos(h), sinh2 = Math.sin(h);
    return new Rgb(
      255 * (l + a * (A * cosh2 + B * sinh2)),
      255 * (l + a * (C * cosh2 + D * sinh2)),
      255 * (l + a * (E * cosh2)),
      this.opacity
    );
  }
}));

// node_modules/.pnpm/d3-interpolate@3.0.2/node_modules/d3-interpolate/dist/d3-interpolate.mjs
function basis(t12, v0, v1, v2, v3) {
  var t22 = t12 * t12, t32 = t22 * t12;
  return ((1 - 3 * t12 + 3 * t22 - t32) * v0 + (4 - 6 * t22 + 3 * t32) * v1 + (1 + 3 * t12 + 3 * t22 - 3 * t32) * v2 + t32 * v3) / 6;
}
function basis$1(values) {
  var n = values.length - 1;
  return function(t) {
    var i = t <= 0 ? t = 0 : t >= 1 ? (t = 1, n - 1) : Math.floor(t * n), v1 = values[i], v2 = values[i + 1], v0 = i > 0 ? values[i - 1] : 2 * v1 - v2, v3 = i < n - 1 ? values[i + 2] : 2 * v2 - v1;
    return basis((t - i / n) * n, v0, v1, v2, v3);
  };
}
function basisClosed(values) {
  var n = values.length;
  return function(t) {
    var i = Math.floor(((t %= 1) < 0 ? ++t : t) * n), v0 = values[(i + n - 1) % n], v1 = values[i % n], v2 = values[(i + 1) % n], v3 = values[(i + 2) % n];
    return basis((t - i / n) * n, v0, v1, v2, v3);
  };
}
var constant3 = (x) => () => x;
function linear(a, d) {
  return function(t) {
    return a + t * d;
  };
}
function exponential(a, b, y) {
  return a = Math.pow(a, y), b = Math.pow(b, y) - a, y = 1 / y, function(t) {
    return Math.pow(a + t * b, y);
  };
}
function hue$1(a, b) {
  var d = b - a;
  return d ? linear(a, d > 180 || d < -180 ? d - 360 * Math.round(d / 360) : d) : constant3(isNaN(a) ? b : a);
}
function gamma(y) {
  return (y = +y) === 1 ? nogamma : function(a, b) {
    return b - a ? exponential(a, b, y) : constant3(isNaN(a) ? b : a);
  };
}
function nogamma(a, b) {
  var d = b - a;
  return d ? linear(a, d) : constant3(isNaN(a) ? b : a);
}
var rgb2 = (function rgbGamma(y) {
  var color2 = gamma(y);
  function rgb3(start2, end) {
    var r = color2((start2 = rgb(start2)).r, (end = rgb(end)).r), g = color2(start2.g, end.g), b = color2(start2.b, end.b), opacity = nogamma(start2.opacity, end.opacity);
    return function(t) {
      start2.r = r(t);
      start2.g = g(t);
      start2.b = b(t);
      start2.opacity = opacity(t);
      return start2 + "";
    };
  }
  rgb3.gamma = rgbGamma;
  return rgb3;
})(1);
function rgbSpline(spline) {
  return function(colors) {
    var n = colors.length, r = new Array(n), g = new Array(n), b = new Array(n), i, color2;
    for (i = 0; i < n; ++i) {
      color2 = rgb(colors[i]);
      r[i] = color2.r || 0;
      g[i] = color2.g || 0;
      b[i] = color2.b || 0;
    }
    r = spline(r);
    g = spline(g);
    b = spline(b);
    color2.opacity = 1;
    return function(t) {
      color2.r = r(t);
      color2.g = g(t);
      color2.b = b(t);
      return color2 + "";
    };
  };
}
var rgbBasis = rgbSpline(basis$1);
var rgbBasisClosed = rgbSpline(basisClosed);
function numberArray(a, b) {
  if (!b) b = [];
  var n = a ? Math.min(b.length, a.length) : 0, c = b.slice(), i;
  return function(t) {
    for (i = 0; i < n; ++i) c[i] = a[i] * (1 - t) + b[i] * t;
    return c;
  };
}
function isNumberArray(x) {
  return ArrayBuffer.isView(x) && !(x instanceof DataView);
}
function genericArray(a, b) {
  var nb = b ? b.length : 0, na = a ? Math.min(nb, a.length) : 0, x = new Array(na), c = new Array(nb), i;
  for (i = 0; i < na; ++i) x[i] = value(a[i], b[i]);
  for (; i < nb; ++i) c[i] = b[i];
  return function(t) {
    for (i = 0; i < na; ++i) c[i] = x[i](t);
    return c;
  };
}
function date(a, b) {
  var d = /* @__PURE__ */ new Date();
  return a = +a, b = +b, function(t) {
    return d.setTime(a * (1 - t) + b * t), d;
  };
}
function number(a, b) {
  return a = +a, b = +b, function(t) {
    return a * (1 - t) + b * t;
  };
}
function object(a, b) {
  var i = {}, c = {}, k;
  if (a === null || typeof a !== "object") a = {};
  if (b === null || typeof b !== "object") b = {};
  for (k in b) {
    if (k in a) {
      i[k] = value(a[k], b[k]);
    } else {
      c[k] = b[k];
    }
  }
  return function(t) {
    for (k in i) c[k] = i[k](t);
    return c;
  };
}
var reA = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g;
var reB = new RegExp(reA.source, "g");
function zero(b) {
  return function() {
    return b;
  };
}
function one(b) {
  return function(t) {
    return b(t) + "";
  };
}
function string(a, b) {
  var bi = reA.lastIndex = reB.lastIndex = 0, am, bm, bs, i = -1, s = [], q = [];
  a = a + "", b = b + "";
  while ((am = reA.exec(a)) && (bm = reB.exec(b))) {
    if ((bs = bm.index) > bi) {
      bs = b.slice(bi, bs);
      if (s[i]) s[i] += bs;
      else s[++i] = bs;
    }
    if ((am = am[0]) === (bm = bm[0])) {
      if (s[i]) s[i] += bm;
      else s[++i] = bm;
    } else {
      s[++i] = null;
      q.push({ i, x: number(am, bm) });
    }
    bi = reB.lastIndex;
  }
  if (bi < b.length) {
    bs = b.slice(bi);
    if (s[i]) s[i] += bs;
    else s[++i] = bs;
  }
  return s.length < 2 ? q[0] ? one(q[0].x) : zero(b) : (b = q.length, function(t) {
    for (var i2 = 0, o; i2 < b; ++i2) s[(o = q[i2]).i] = o.x(t);
    return s.join("");
  });
}
function value(a, b) {
  var t = typeof b, c;
  return b == null || t === "boolean" ? constant3(b) : (t === "number" ? number : t === "string" ? (c = color(b)) ? (b = c, rgb2) : string : b instanceof color ? rgb2 : b instanceof Date ? date : isNumberArray(b) ? numberArray : Array.isArray(b) ? genericArray : typeof b.valueOf !== "function" && typeof b.toString !== "function" || isNaN(b) ? object : number)(a, b);
}
var degrees2 = 180 / Math.PI;
var identity = {
  translateX: 0,
  translateY: 0,
  rotate: 0,
  skewX: 0,
  scaleX: 1,
  scaleY: 1
};
function decompose(a, b, c, d, e, f) {
  var scaleX, scaleY, skewX;
  if (scaleX = Math.sqrt(a * a + b * b)) a /= scaleX, b /= scaleX;
  if (skewX = a * c + b * d) c -= a * skewX, d -= b * skewX;
  if (scaleY = Math.sqrt(c * c + d * d)) c /= scaleY, d /= scaleY, skewX /= scaleY;
  if (a * d < b * c) a = -a, b = -b, skewX = -skewX, scaleX = -scaleX;
  return {
    translateX: e,
    translateY: f,
    rotate: Math.atan2(b, a) * degrees2,
    skewX: Math.atan(skewX) * degrees2,
    scaleX,
    scaleY
  };
}
var svgNode;
function parseCss(value2) {
  const m = new (typeof DOMMatrix === "function" ? DOMMatrix : WebKitCSSMatrix)(value2 + "");
  return m.isIdentity ? identity : decompose(m.a, m.b, m.c, m.d, m.e, m.f);
}
function parseSvg(value2) {
  if (value2 == null) return identity;
  if (!svgNode) svgNode = document.createElementNS("http://www.w3.org/2000/svg", "g");
  svgNode.setAttribute("transform", value2);
  if (!(value2 = svgNode.transform.baseVal.consolidate())) return identity;
  value2 = value2.matrix;
  return decompose(value2.a, value2.b, value2.c, value2.d, value2.e, value2.f);
}
function interpolateTransform(parse, pxComma, pxParen, degParen) {
  function pop(s) {
    return s.length ? s.pop() + " " : "";
  }
  function translate(xa, ya, xb, yb, s, q) {
    if (xa !== xb || ya !== yb) {
      var i = s.push("translate(", null, pxComma, null, pxParen);
      q.push({ i: i - 4, x: number(xa, xb) }, { i: i - 2, x: number(ya, yb) });
    } else if (xb || yb) {
      s.push("translate(" + xb + pxComma + yb + pxParen);
    }
  }
  function rotate(a, b, s, q) {
    if (a !== b) {
      if (a - b > 180) b += 360;
      else if (b - a > 180) a += 360;
      q.push({ i: s.push(pop(s) + "rotate(", null, degParen) - 2, x: number(a, b) });
    } else if (b) {
      s.push(pop(s) + "rotate(" + b + degParen);
    }
  }
  function skewX(a, b, s, q) {
    if (a !== b) {
      q.push({ i: s.push(pop(s) + "skewX(", null, degParen) - 2, x: number(a, b) });
    } else if (b) {
      s.push(pop(s) + "skewX(" + b + degParen);
    }
  }
  function scale(xa, ya, xb, yb, s, q) {
    if (xa !== xb || ya !== yb) {
      var i = s.push(pop(s) + "scale(", null, ",", null, ")");
      q.push({ i: i - 4, x: number(xa, xb) }, { i: i - 2, x: number(ya, yb) });
    } else if (xb !== 1 || yb !== 1) {
      s.push(pop(s) + "scale(" + xb + "," + yb + ")");
    }
  }
  return function(a, b) {
    var s = [], q = [];
    a = parse(a), b = parse(b);
    translate(a.translateX, a.translateY, b.translateX, b.translateY, s, q);
    rotate(a.rotate, b.rotate, s, q);
    skewX(a.skewX, b.skewX, s, q);
    scale(a.scaleX, a.scaleY, b.scaleX, b.scaleY, s, q);
    a = b = null;
    return function(t) {
      var i = -1, n = q.length, o;
      while (++i < n) s[(o = q[i]).i] = o.x(t);
      return s.join("");
    };
  };
}
var interpolateTransformCss = interpolateTransform(parseCss, "px, ", "px)", "deg)");
var interpolateTransformSvg = interpolateTransform(parseSvg, ", ", ")", ")");
var epsilon2 = 1e-12;
function cosh(x) {
  return ((x = Math.exp(x)) + 1 / x) / 2;
}
function sinh(x) {
  return ((x = Math.exp(x)) - 1 / x) / 2;
}
function tanh(x) {
  return ((x = Math.exp(2 * x)) - 1) / (x + 1);
}
var zoom = (function zoomRho(rho, rho2, rho4) {
  function zoom3(p0, p1) {
    var ux0 = p0[0], uy0 = p0[1], w0 = p0[2], ux1 = p1[0], uy1 = p1[1], w1 = p1[2], dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, i, S;
    if (d2 < epsilon2) {
      S = Math.log(w1 / w0) / rho;
      i = function(t) {
        return [
          ux0 + t * dx,
          uy0 + t * dy,
          w0 * Math.exp(rho * t * S)
        ];
      };
    } else {
      var d1 = Math.sqrt(d2), b02 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1), b12 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1), r0 = Math.log(Math.sqrt(b02 * b02 + 1) - b02), r1 = Math.log(Math.sqrt(b12 * b12 + 1) - b12);
      S = (r1 - r0) / rho;
      i = function(t) {
        var s = t * S, coshr0 = cosh(r0), u = w0 / (rho2 * d1) * (coshr0 * tanh(rho * s + r0) - sinh(r0));
        return [
          ux0 + u * dx,
          uy0 + u * dy,
          w0 * coshr0 / cosh(rho * s + r0)
        ];
      };
    }
    i.duration = Math.abs(S) * 1e3 * rho / Math.SQRT2;
    return i;
  }
  zoom3.rho = function(_) {
    var _1 = Math.max(1e-3, +_), _2 = _1 * _1, _4 = _2 * _2;
    return zoomRho(_1, _2, _4);
  };
  return zoom3;
})(Math.SQRT2, 2, 4);
function hsl2(hue) {
  return function(start2, end) {
    var h = hue((start2 = hsl(start2)).h, (end = hsl(end)).h), s = nogamma(start2.s, end.s), l = nogamma(start2.l, end.l), opacity = nogamma(start2.opacity, end.opacity);
    return function(t) {
      start2.h = h(t);
      start2.s = s(t);
      start2.l = l(t);
      start2.opacity = opacity(t);
      return start2 + "";
    };
  };
}
var hsl_default = hsl2(hue$1);
var hslLong = hsl2(nogamma);
function hcl2(hue) {
  return function(start2, end) {
    var h = hue((start2 = hcl(start2)).h, (end = hcl(end)).h), c = nogamma(start2.c, end.c), l = nogamma(start2.l, end.l), opacity = nogamma(start2.opacity, end.opacity);
    return function(t) {
      start2.h = h(t);
      start2.c = c(t);
      start2.l = l(t);
      start2.opacity = opacity(t);
      return start2 + "";
    };
  };
}
var hcl_default = hcl2(hue$1);
var hclLong = hcl2(nogamma);
function cubehelix2(hue) {
  return (function cubehelixGamma(y) {
    y = +y;
    function cubehelix3(start2, end) {
      var h = hue((start2 = cubehelix(start2)).h, (end = cubehelix(end)).h), s = nogamma(start2.s, end.s), l = nogamma(start2.l, end.l), opacity = nogamma(start2.opacity, end.opacity);
      return function(t) {
        start2.h = h(t);
        start2.s = s(t);
        start2.l = l(Math.pow(t, y));
        start2.opacity = opacity(t);
        return start2 + "";
      };
    }
    cubehelix3.gamma = cubehelixGamma;
    return cubehelix3;
  })(1);
}
var cubehelix_default = cubehelix2(hue$1);
var cubehelixLong = cubehelix2(nogamma);

// node_modules/.pnpm/d3-timer@3.0.2/node_modules/d3-timer/dist/d3-timer.mjs
var frame = 0;
var timeout$1 = 0;
var interval$1 = 0;
var pokeDelay = 1e3;
var taskHead;
var taskTail;
var clockLast = 0;
var clockNow = 0;
var clockSkew = 0;
var clock = typeof performance === "object" && performance.now ? performance : Date;
var setFrame = typeof window === "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function(f) {
  setTimeout(f, 17);
};
function now() {
  return clockNow || (setFrame(clearNow), clockNow = clock.now() + clockSkew);
}
function clearNow() {
  clockNow = 0;
}
function Timer() {
  this._call = this._time = this._next = null;
}
Timer.prototype = timer.prototype = {
  constructor: Timer,
  restart: function(callback, delay, time) {
    if (typeof callback !== "function") throw new TypeError("callback is not a function");
    time = (time == null ? now() : +time) + (delay == null ? 0 : +delay);
    if (!this._next && taskTail !== this) {
      if (taskTail) taskTail._next = this;
      else taskHead = this;
      taskTail = this;
    }
    this._call = callback;
    this._time = time;
    sleep();
  },
  stop: function() {
    if (this._call) {
      this._call = null;
      this._time = Infinity;
      sleep();
    }
  }
};
function timer(callback, delay, time) {
  var t = new Timer();
  t.restart(callback, delay, time);
  return t;
}
function timerFlush() {
  now();
  ++frame;
  var t = taskHead, e;
  while (t) {
    if ((e = clockNow - t._time) >= 0) t._call.call(void 0, e);
    t = t._next;
  }
  --frame;
}
function wake() {
  clockNow = (clockLast = clock.now()) + clockSkew;
  frame = timeout$1 = 0;
  try {
    timerFlush();
  } finally {
    frame = 0;
    nap();
    clockNow = 0;
  }
}
function poke() {
  var now2 = clock.now(), delay = now2 - clockLast;
  if (delay > pokeDelay) clockSkew -= delay, clockLast = now2;
}
function nap() {
  var t02, t12 = taskHead, t22, time = Infinity;
  while (t12) {
    if (t12._call) {
      if (time > t12._time) time = t12._time;
      t02 = t12, t12 = t12._next;
    } else {
      t22 = t12._next, t12._next = null;
      t12 = t02 ? t02._next = t22 : taskHead = t22;
    }
  }
  taskTail = t02;
  sleep(time);
}
function sleep(time) {
  if (frame) return;
  if (timeout$1) timeout$1 = clearTimeout(timeout$1);
  var delay = time - clockNow;
  if (delay > 24) {
    if (time < Infinity) timeout$1 = setTimeout(wake, Math.ceil(time - clock.now() - clockSkew) + 1);
    if (interval$1) interval$1 = clearInterval(interval$1);
  } else {
    if (!interval$1) clockLast = clock.now(), interval$1 = setInterval(poke, pokeDelay);
    frame = 1, setFrame(wake);
  }
}
function timeout(callback, delay, time) {
  var t = new Timer();
  delay = delay == null ? 0 : +delay;
  t.restart((elapsed) => {
    t.stop();
    callback(elapsed + delay);
  }, delay, time);
  return t;
}

// node_modules/.pnpm/d3-ease@3.0.2/node_modules/d3-ease/dist/d3-ease.mjs
function cubicInOut(t) {
  return ((t *= 2) <= 1 ? t * t * t : (t -= 2) * t * t + 2) / 2;
}
var exponent = 3;
var polyIn = (function custom(e) {
  e = +e;
  function polyIn2(t) {
    return Math.pow(t, e);
  }
  polyIn2.exponent = custom;
  return polyIn2;
})(exponent);
var polyOut = (function custom2(e) {
  e = +e;
  function polyOut2(t) {
    return 1 - Math.pow(1 - t, e);
  }
  polyOut2.exponent = custom2;
  return polyOut2;
})(exponent);
var polyInOut = (function custom3(e) {
  e = +e;
  function polyInOut2(t) {
    return ((t *= 2) <= 1 ? Math.pow(t, e) : 2 - Math.pow(2 - t, e)) / 2;
  }
  polyInOut2.exponent = custom3;
  return polyInOut2;
})(exponent);
var pi = Math.PI;
var halfPi = pi / 2;
function tpmt(x) {
  return (Math.pow(2, -10 * x) - 9765625e-10) * 1.0009775171065494;
}
var b1 = 4 / 11;
var b2 = 6 / 11;
var b3 = 8 / 11;
var b4 = 3 / 4;
var b5 = 9 / 11;
var b6 = 10 / 11;
var b7 = 15 / 16;
var b8 = 21 / 22;
var b9 = 63 / 64;
var b0 = 1 / b1 / b1;
var overshoot = 1.70158;
var backIn = (function custom4(s) {
  s = +s;
  function backIn2(t) {
    return (t = +t) * t * (s * (t - 1) + t);
  }
  backIn2.overshoot = custom4;
  return backIn2;
})(overshoot);
var backOut = (function custom5(s) {
  s = +s;
  function backOut2(t) {
    return --t * t * ((t + 1) * s + t) + 1;
  }
  backOut2.overshoot = custom5;
  return backOut2;
})(overshoot);
var backInOut = (function custom6(s) {
  s = +s;
  function backInOut2(t) {
    return ((t *= 2) < 1 ? t * t * ((s + 1) * t - s) : (t -= 2) * t * ((s + 1) * t + s) + 2) / 2;
  }
  backInOut2.overshoot = custom6;
  return backInOut2;
})(overshoot);
var tau = 2 * Math.PI;
var amplitude = 1;
var period = 0.3;
var elasticIn = (function custom7(a, p) {
  var s = Math.asin(1 / (a = Math.max(1, a))) * (p /= tau);
  function elasticIn2(t) {
    return a * tpmt(- --t) * Math.sin((s - t) / p);
  }
  elasticIn2.amplitude = function(a2) {
    return custom7(a2, p * tau);
  };
  elasticIn2.period = function(p2) {
    return custom7(a, p2);
  };
  return elasticIn2;
})(amplitude, period);
var elasticOut = (function custom8(a, p) {
  var s = Math.asin(1 / (a = Math.max(1, a))) * (p /= tau);
  function elasticOut2(t) {
    return 1 - a * tpmt(t = +t) * Math.sin((t + s) / p);
  }
  elasticOut2.amplitude = function(a2) {
    return custom8(a2, p * tau);
  };
  elasticOut2.period = function(p2) {
    return custom8(a, p2);
  };
  return elasticOut2;
})(amplitude, period);
var elasticInOut = (function custom9(a, p) {
  var s = Math.asin(1 / (a = Math.max(1, a))) * (p /= tau);
  function elasticInOut2(t) {
    return ((t = t * 2 - 1) < 0 ? a * tpmt(-t) * Math.sin((s - t) / p) : 2 - a * tpmt(t) * Math.sin((s + t) / p)) / 2;
  }
  elasticInOut2.amplitude = function(a2) {
    return custom9(a2, p * tau);
  };
  elasticInOut2.period = function(p2) {
    return custom9(a, p2);
  };
  return elasticInOut2;
})(amplitude, period);

// node_modules/.pnpm/d3-transition@3.0.2_d3-selection@3.0.1/node_modules/d3-transition/dist/d3-transition.mjs
var emptyOn = dispatch("start", "end", "cancel", "interrupt");
var emptyTween = [];
var CREATED = 0;
var SCHEDULED = 1;
var STARTING = 2;
var STARTED = 3;
var RUNNING = 4;
var ENDING = 5;
var ENDED = 6;
function schedule(node, name2, id2, index2, group, timing) {
  var schedules = node.__transition;
  if (!schedules) node.__transition = {};
  else if (id2 in schedules) return;
  create(node, id2, {
    name: name2,
    index: index2,
    // For context during callback.
    group,
    // For context during callback.
    on: emptyOn,
    tween: emptyTween,
    time: timing.time,
    delay: timing.delay,
    duration: timing.duration,
    ease: timing.ease,
    timer: null,
    state: CREATED
  });
}
function init(node, id2) {
  var schedule2 = get2(node, id2);
  if (schedule2.state > CREATED) throw new Error("too late; already scheduled");
  return schedule2;
}
function set2(node, id2) {
  var schedule2 = get2(node, id2);
  if (schedule2.state > STARTED) throw new Error("too late; already running");
  return schedule2;
}
function get2(node, id2) {
  var schedule2 = node.__transition;
  if (!schedule2 || !(schedule2 = schedule2[id2])) throw new Error("transition not found");
  return schedule2;
}
function create(node, id2, self) {
  var schedules = node.__transition, tween;
  schedules[id2] = self;
  self.timer = timer(schedule2, 0, self.time);
  function schedule2(elapsed) {
    self.state = SCHEDULED;
    self.timer.restart(start2, self.delay, self.time);
    if (self.delay <= elapsed) start2(elapsed - self.delay);
  }
  function start2(elapsed) {
    var i, j, n, o;
    if (self.state !== SCHEDULED) return stop();
    for (i in schedules) {
      o = schedules[i];
      if (o.name !== self.name) continue;
      if (o.state === STARTED) return timeout(start2);
      if (o.state === RUNNING) {
        o.state = ENDED;
        o.timer.stop();
        o.on.call("interrupt", node, node.__data__, o.index, o.group);
        delete schedules[i];
      } else if (+i < id2) {
        o.state = ENDED;
        o.timer.stop();
        o.on.call("cancel", node, node.__data__, o.index, o.group);
        delete schedules[i];
      }
    }
    timeout(function() {
      if (self.state === STARTED) {
        self.state = RUNNING;
        self.timer.restart(tick, self.delay, self.time);
        tick(elapsed);
      }
    });
    self.state = STARTING;
    self.on.call("start", node, node.__data__, self.index, self.group);
    if (self.state !== STARTING) return;
    self.state = STARTED;
    tween = new Array(n = self.tween.length);
    for (i = 0, j = -1; i < n; ++i) {
      if (o = self.tween[i].value.call(node, node.__data__, self.index, self.group)) {
        tween[++j] = o;
      }
    }
    tween.length = j + 1;
  }
  function tick(elapsed) {
    var t = elapsed < self.duration ? self.ease.call(null, elapsed / self.duration) : (self.timer.restart(stop), self.state = ENDING, 1), i = -1, n = tween.length;
    while (++i < n) {
      tween[i].call(node, t);
    }
    if (self.state === ENDING) {
      self.on.call("end", node, node.__data__, self.index, self.group);
      stop();
    }
  }
  function stop() {
    self.state = ENDED;
    self.timer.stop();
    delete schedules[id2];
    for (var i in schedules) return;
    delete node.__transition;
  }
}
function interrupt(node, name2) {
  var schedules = node.__transition, schedule2, active, empty2 = true, i;
  if (!schedules) return;
  name2 = name2 == null ? null : name2 + "";
  for (i in schedules) {
    if ((schedule2 = schedules[i]).name !== name2) {
      empty2 = false;
      continue;
    }
    active = schedule2.state > STARTING && schedule2.state < ENDING;
    schedule2.state = ENDED;
    schedule2.timer.stop();
    schedule2.on.call(active ? "interrupt" : "cancel", node, node.__data__, schedule2.index, schedule2.group);
    delete schedules[i];
  }
  if (empty2) delete node.__transition;
}
function selection_interrupt(name2) {
  return this.each(function() {
    interrupt(this, name2);
  });
}
function tweenRemove(id2, name2) {
  var tween0, tween1;
  return function() {
    var schedule2 = set2(this, id2), tween = schedule2.tween;
    if (tween !== tween0) {
      tween1 = tween0 = tween;
      for (var i = 0, n = tween1.length; i < n; ++i) {
        if (tween1[i].name === name2) {
          tween1 = tween1.slice();
          tween1.splice(i, 1);
          break;
        }
      }
    }
    schedule2.tween = tween1;
  };
}
function tweenFunction(id2, name2, value2) {
  var tween0, tween1;
  if (typeof value2 !== "function") throw new Error();
  return function() {
    var schedule2 = set2(this, id2), tween = schedule2.tween;
    if (tween !== tween0) {
      tween1 = (tween0 = tween).slice();
      for (var t = { name: name2, value: value2 }, i = 0, n = tween1.length; i < n; ++i) {
        if (tween1[i].name === name2) {
          tween1[i] = t;
          break;
        }
      }
      if (i === n) tween1.push(t);
    }
    schedule2.tween = tween1;
  };
}
function transition_tween(name2, value2) {
  var id2 = this._id;
  name2 += "";
  if (arguments.length < 2) {
    var tween = get2(this.node(), id2).tween;
    for (var i = 0, n = tween.length, t; i < n; ++i) {
      if ((t = tween[i]).name === name2) {
        return t.value;
      }
    }
    return null;
  }
  return this.each((value2 == null ? tweenRemove : tweenFunction)(id2, name2, value2));
}
function tweenValue(transition2, name2, value2) {
  var id2 = transition2._id;
  transition2.each(function() {
    var schedule2 = set2(this, id2);
    (schedule2.value || (schedule2.value = {}))[name2] = value2.apply(this, arguments);
  });
  return function(node) {
    return get2(node, id2).value[name2];
  };
}
function interpolate(a, b) {
  var c;
  return (typeof b === "number" ? number : b instanceof color ? rgb2 : (c = color(b)) ? (b = c, rgb2) : string)(a, b);
}
function attrRemove2(name2) {
  return function() {
    this.removeAttribute(name2);
  };
}
function attrRemoveNS2(fullname) {
  return function() {
    this.removeAttributeNS(fullname.space, fullname.local);
  };
}
function attrConstant2(name2, interpolate2, value1) {
  var string00, string1 = value1 + "", interpolate0;
  return function() {
    var string0 = this.getAttribute(name2);
    return string0 === string1 ? null : string0 === string00 ? interpolate0 : interpolate0 = interpolate2(string00 = string0, value1);
  };
}
function attrConstantNS2(fullname, interpolate2, value1) {
  var string00, string1 = value1 + "", interpolate0;
  return function() {
    var string0 = this.getAttributeNS(fullname.space, fullname.local);
    return string0 === string1 ? null : string0 === string00 ? interpolate0 : interpolate0 = interpolate2(string00 = string0, value1);
  };
}
function attrFunction2(name2, interpolate2, value2) {
  var string00, string10, interpolate0;
  return function() {
    var string0, value1 = value2(this), string1;
    if (value1 == null) return void this.removeAttribute(name2);
    string0 = this.getAttribute(name2);
    string1 = value1 + "";
    return string0 === string1 ? null : string0 === string00 && string1 === string10 ? interpolate0 : (string10 = string1, interpolate0 = interpolate2(string00 = string0, value1));
  };
}
function attrFunctionNS2(fullname, interpolate2, value2) {
  var string00, string10, interpolate0;
  return function() {
    var string0, value1 = value2(this), string1;
    if (value1 == null) return void this.removeAttributeNS(fullname.space, fullname.local);
    string0 = this.getAttributeNS(fullname.space, fullname.local);
    string1 = value1 + "";
    return string0 === string1 ? null : string0 === string00 && string1 === string10 ? interpolate0 : (string10 = string1, interpolate0 = interpolate2(string00 = string0, value1));
  };
}
function transition_attr(name2, value2) {
  var fullname = namespace(name2), i = fullname === "transform" ? interpolateTransformSvg : interpolate;
  return this.attrTween(name2, typeof value2 === "function" ? (fullname.local ? attrFunctionNS2 : attrFunction2)(fullname, i, tweenValue(this, "attr." + name2, value2)) : value2 == null ? (fullname.local ? attrRemoveNS2 : attrRemove2)(fullname) : (fullname.local ? attrConstantNS2 : attrConstant2)(fullname, i, value2));
}
function attrInterpolate(name2, i) {
  return function(t) {
    this.setAttribute(name2, i.call(this, t));
  };
}
function attrInterpolateNS(fullname, i) {
  return function(t) {
    this.setAttributeNS(fullname.space, fullname.local, i.call(this, t));
  };
}
function attrTweenNS(fullname, value2) {
  var t02, i0;
  function tween() {
    var i = value2.apply(this, arguments);
    if (i !== i0) t02 = (i0 = i) && attrInterpolateNS(fullname, i);
    return t02;
  }
  tween._value = value2;
  return tween;
}
function attrTween(name2, value2) {
  var t02, i0;
  function tween() {
    var i = value2.apply(this, arguments);
    if (i !== i0) t02 = (i0 = i) && attrInterpolate(name2, i);
    return t02;
  }
  tween._value = value2;
  return tween;
}
function transition_attrTween(name2, value2) {
  var key = "attr." + name2;
  if (arguments.length < 2) return (key = this.tween(key)) && key._value;
  if (value2 == null) return this.tween(key, null);
  if (typeof value2 !== "function") throw new Error();
  var fullname = namespace(name2);
  return this.tween(key, (fullname.local ? attrTweenNS : attrTween)(fullname, value2));
}
function delayFunction(id2, value2) {
  return function() {
    init(this, id2).delay = +value2.apply(this, arguments);
  };
}
function delayConstant(id2, value2) {
  return value2 = +value2, function() {
    init(this, id2).delay = value2;
  };
}
function transition_delay(value2) {
  var id2 = this._id;
  return arguments.length ? this.each((typeof value2 === "function" ? delayFunction : delayConstant)(id2, value2)) : get2(this.node(), id2).delay;
}
function durationFunction(id2, value2) {
  return function() {
    set2(this, id2).duration = +value2.apply(this, arguments);
  };
}
function durationConstant(id2, value2) {
  return value2 = +value2, function() {
    set2(this, id2).duration = value2;
  };
}
function transition_duration(value2) {
  var id2 = this._id;
  return arguments.length ? this.each((typeof value2 === "function" ? durationFunction : durationConstant)(id2, value2)) : get2(this.node(), id2).duration;
}
function easeConstant(id2, value2) {
  if (typeof value2 !== "function") throw new Error();
  return function() {
    set2(this, id2).ease = value2;
  };
}
function transition_ease(value2) {
  var id2 = this._id;
  return arguments.length ? this.each(easeConstant(id2, value2)) : get2(this.node(), id2).ease;
}
function easeVarying(id2, value2) {
  return function() {
    var v = value2.apply(this, arguments);
    if (typeof v !== "function") throw new Error();
    set2(this, id2).ease = v;
  };
}
function transition_easeVarying(value2) {
  if (typeof value2 !== "function") throw new Error();
  return this.each(easeVarying(this._id, value2));
}
function transition_filter(match) {
  if (typeof match !== "function") match = matcher(match);
  for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
    for (var group = groups[j], n = group.length, subgroup = subgroups[j] = [], node, i = 0; i < n; ++i) {
      if ((node = group[i]) && match.call(node, node.__data__, i, group)) {
        subgroup.push(node);
      }
    }
  }
  return new Transition(subgroups, this._parents, this._name, this._id);
}
function transition_merge(transition2) {
  if (transition2._id !== this._id) throw new Error();
  for (var groups0 = this._groups, groups1 = transition2._groups, m0 = groups0.length, m1 = groups1.length, m = Math.min(m0, m1), merges = new Array(m0), j = 0; j < m; ++j) {
    for (var group0 = groups0[j], group1 = groups1[j], n = group0.length, merge = merges[j] = new Array(n), node, i = 0; i < n; ++i) {
      if (node = group0[i] || group1[i]) {
        merge[i] = node;
      }
    }
  }
  for (; j < m0; ++j) {
    merges[j] = groups0[j];
  }
  return new Transition(merges, this._parents, this._name, this._id);
}
function start(name2) {
  return (name2 + "").trim().split(/^|\s+/).every(function(t) {
    var i = t.indexOf(".");
    if (i >= 0) t = t.slice(0, i);
    return !t || t === "start";
  });
}
function onFunction(id2, name2, listener) {
  var on0, on1, sit = start(name2) ? init : set2;
  return function() {
    var schedule2 = sit(this, id2), on = schedule2.on;
    if (on !== on0) (on1 = (on0 = on).copy()).on(name2, listener);
    schedule2.on = on1;
  };
}
function transition_on(name2, listener) {
  var id2 = this._id;
  return arguments.length < 2 ? get2(this.node(), id2).on.on(name2) : this.each(onFunction(id2, name2, listener));
}
function removeFunction(id2) {
  return function() {
    var parent = this.parentNode;
    for (var i in this.__transition) if (+i !== id2) return;
    if (parent) parent.removeChild(this);
  };
}
function transition_remove() {
  return this.on("end.remove", removeFunction(this._id));
}
function transition_select(select2) {
  var name2 = this._name, id2 = this._id;
  if (typeof select2 !== "function") select2 = selector(select2);
  for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
    for (var group = groups[j], n = group.length, subgroup = subgroups[j] = new Array(n), node, subnode, i = 0; i < n; ++i) {
      if ((node = group[i]) && (subnode = select2.call(node, node.__data__, i, group))) {
        if ("__data__" in node) subnode.__data__ = node.__data__;
        subgroup[i] = subnode;
        schedule(subgroup[i], name2, id2, i, subgroup, get2(node, id2));
      }
    }
  }
  return new Transition(subgroups, this._parents, name2, id2);
}
function transition_selectAll(select2) {
  var name2 = this._name, id2 = this._id;
  if (typeof select2 !== "function") select2 = selectorAll(select2);
  for (var groups = this._groups, m = groups.length, subgroups = [], parents = [], j = 0; j < m; ++j) {
    for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) {
      if (node = group[i]) {
        for (var children2 = select2.call(node, node.__data__, i, group), child, inherit2 = get2(node, id2), k = 0, l = children2.length; k < l; ++k) {
          if (child = children2[k]) {
            schedule(child, name2, id2, k, children2, inherit2);
          }
        }
        subgroups.push(children2);
        parents.push(node);
      }
    }
  }
  return new Transition(subgroups, parents, name2, id2);
}
var Selection2 = selection.prototype.constructor;
function transition_selection() {
  return new Selection2(this._groups, this._parents);
}
function styleNull(name2, interpolate2) {
  var string00, string10, interpolate0;
  return function() {
    var string0 = styleValue(this, name2), string1 = (this.style.removeProperty(name2), styleValue(this, name2));
    return string0 === string1 ? null : string0 === string00 && string1 === string10 ? interpolate0 : interpolate0 = interpolate2(string00 = string0, string10 = string1);
  };
}
function styleRemove2(name2) {
  return function() {
    this.style.removeProperty(name2);
  };
}
function styleConstant2(name2, interpolate2, value1) {
  var string00, string1 = value1 + "", interpolate0;
  return function() {
    var string0 = styleValue(this, name2);
    return string0 === string1 ? null : string0 === string00 ? interpolate0 : interpolate0 = interpolate2(string00 = string0, value1);
  };
}
function styleFunction2(name2, interpolate2, value2) {
  var string00, string10, interpolate0;
  return function() {
    var string0 = styleValue(this, name2), value1 = value2(this), string1 = value1 + "";
    if (value1 == null) string1 = value1 = (this.style.removeProperty(name2), styleValue(this, name2));
    return string0 === string1 ? null : string0 === string00 && string1 === string10 ? interpolate0 : (string10 = string1, interpolate0 = interpolate2(string00 = string0, value1));
  };
}
function styleMaybeRemove(id2, name2) {
  var on0, on1, listener0, key = "style." + name2, event = "end." + key, remove2;
  return function() {
    var schedule2 = set2(this, id2), on = schedule2.on, listener = schedule2.value[key] == null ? remove2 || (remove2 = styleRemove2(name2)) : void 0;
    if (on !== on0 || listener0 !== listener) (on1 = (on0 = on).copy()).on(event, listener0 = listener);
    schedule2.on = on1;
  };
}
function transition_style(name2, value2, priority) {
  var i = (name2 += "") === "transform" ? interpolateTransformCss : interpolate;
  return value2 == null ? this.styleTween(name2, styleNull(name2, i)).on("end.style." + name2, styleRemove2(name2)) : typeof value2 === "function" ? this.styleTween(name2, styleFunction2(name2, i, tweenValue(this, "style." + name2, value2))).each(styleMaybeRemove(this._id, name2)) : this.styleTween(name2, styleConstant2(name2, i, value2), priority).on("end.style." + name2, null);
}
function styleInterpolate(name2, i, priority) {
  return function(t) {
    this.style.setProperty(name2, i.call(this, t), priority);
  };
}
function styleTween(name2, value2, priority) {
  var t, i0;
  function tween() {
    var i = value2.apply(this, arguments);
    if (i !== i0) t = (i0 = i) && styleInterpolate(name2, i, priority);
    return t;
  }
  tween._value = value2;
  return tween;
}
function transition_styleTween(name2, value2, priority) {
  var key = "style." + (name2 += "");
  if (arguments.length < 2) return (key = this.tween(key)) && key._value;
  if (value2 == null) return this.tween(key, null);
  if (typeof value2 !== "function") throw new Error();
  return this.tween(key, styleTween(name2, value2, priority == null ? "" : priority));
}
function textConstant2(value2) {
  return function() {
    this.textContent = value2;
  };
}
function textFunction2(value2) {
  return function() {
    var value1 = value2(this);
    this.textContent = value1 == null ? "" : value1;
  };
}
function transition_text(value2) {
  return this.tween("text", typeof value2 === "function" ? textFunction2(tweenValue(this, "text", value2)) : textConstant2(value2 == null ? "" : value2 + ""));
}
function textInterpolate(i) {
  return function(t) {
    this.textContent = i.call(this, t);
  };
}
function textTween(value2) {
  var t02, i0;
  function tween() {
    var i = value2.apply(this, arguments);
    if (i !== i0) t02 = (i0 = i) && textInterpolate(i);
    return t02;
  }
  tween._value = value2;
  return tween;
}
function transition_textTween(value2) {
  var key = "text";
  if (arguments.length < 1) return (key = this.tween(key)) && key._value;
  if (value2 == null) return this.tween(key, null);
  if (typeof value2 !== "function") throw new Error();
  return this.tween(key, textTween(value2));
}
function transition_transition() {
  var name2 = this._name, id0 = this._id, id1 = newId();
  for (var groups = this._groups, m = groups.length, j = 0; j < m; ++j) {
    for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) {
      if (node = group[i]) {
        var inherit2 = get2(node, id0);
        schedule(node, name2, id1, i, group, {
          time: inherit2.time + inherit2.delay + inherit2.duration,
          delay: 0,
          duration: inherit2.duration,
          ease: inherit2.ease
        });
      }
    }
  }
  return new Transition(groups, this._parents, name2, id1);
}
function transition_end() {
  var on0, on1, that = this, id2 = that._id, size = that.size();
  return new Promise(function(resolve, reject) {
    var cancel = { value: reject }, end = { value: function() {
      if (--size === 0) resolve();
    } };
    that.each(function() {
      var schedule2 = set2(this, id2), on = schedule2.on;
      if (on !== on0) {
        on1 = (on0 = on).copy();
        on1._.cancel.push(cancel);
        on1._.interrupt.push(cancel);
        on1._.end.push(end);
      }
      schedule2.on = on1;
    });
    if (size === 0) resolve();
  });
}
var id = 0;
function Transition(groups, parents, name2, id2) {
  this._groups = groups;
  this._parents = parents;
  this._name = name2;
  this._id = id2;
}
function transition(name2) {
  return selection().transition(name2);
}
function newId() {
  return ++id;
}
var selection_prototype = selection.prototype;
Transition.prototype = transition.prototype = {
  constructor: Transition,
  select: transition_select,
  selectAll: transition_selectAll,
  selectChild: selection_prototype.selectChild,
  selectChildren: selection_prototype.selectChildren,
  filter: transition_filter,
  merge: transition_merge,
  selection: transition_selection,
  transition: transition_transition,
  call: selection_prototype.call,
  nodes: selection_prototype.nodes,
  node: selection_prototype.node,
  size: selection_prototype.size,
  empty: selection_prototype.empty,
  each: selection_prototype.each,
  on: transition_on,
  attr: transition_attr,
  attrTween: transition_attrTween,
  style: transition_style,
  styleTween: transition_styleTween,
  text: transition_text,
  textTween: transition_textTween,
  remove: transition_remove,
  tween: transition_tween,
  delay: transition_delay,
  duration: transition_duration,
  ease: transition_ease,
  easeVarying: transition_easeVarying,
  end: transition_end,
  [Symbol.iterator]: selection_prototype[Symbol.iterator]
};
var defaultTiming = {
  time: null,
  // Set on use.
  delay: 0,
  duration: 250,
  ease: cubicInOut
};
function inherit(node, id2) {
  var timing;
  while (!(timing = node.__transition) || !(timing = timing[id2])) {
    if (!(node = node.parentNode)) {
      throw new Error(`transition ${id2} not found`);
    }
  }
  return timing;
}
function selection_transition(name2) {
  var id2, timing;
  if (name2 instanceof Transition) {
    id2 = name2._id, name2 = name2._name;
  } else {
    id2 = newId(), (timing = defaultTiming).time = now(), name2 = name2 == null ? null : name2 + "";
  }
  for (var groups = this._groups, m = groups.length, j = 0; j < m; ++j) {
    for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) {
      if (node = group[i]) {
        schedule(node, name2, id2, i, group, timing || inherit(node, id2));
      }
    }
  }
  return new Transition(groups, this._parents, name2, id2);
}
selection.prototype.interrupt = selection_interrupt;
selection.prototype.transition = selection_transition;

// node_modules/.pnpm/d3-zoom@3.0.1/node_modules/d3-zoom/dist/d3-zoom.mjs
var constant4 = (x) => () => x;
function ZoomEvent(type, {
  sourceEvent: sourceEvent2,
  target,
  transform: transform2,
  dispatch: dispatch2
}) {
  Object.defineProperties(this, {
    type: { value: type, enumerable: true, configurable: true },
    sourceEvent: { value: sourceEvent2, enumerable: true, configurable: true },
    target: { value: target, enumerable: true, configurable: true },
    transform: { value: transform2, enumerable: true, configurable: true },
    _: { value: dispatch2 }
  });
}
function Transform(k, x, y) {
  this.k = k;
  this.x = x;
  this.y = y;
}
Transform.prototype = {
  constructor: Transform,
  scale: function(k) {
    return k === 1 ? this : new Transform(this.k * k, this.x, this.y);
  },
  translate: function(x, y) {
    return x === 0 & y === 0 ? this : new Transform(this.k, this.x + this.k * x, this.y + this.k * y);
  },
  apply: function(point) {
    return [point[0] * this.k + this.x, point[1] * this.k + this.y];
  },
  applyX: function(x) {
    return x * this.k + this.x;
  },
  applyY: function(y) {
    return y * this.k + this.y;
  },
  invert: function(location) {
    return [(location[0] - this.x) / this.k, (location[1] - this.y) / this.k];
  },
  invertX: function(x) {
    return (x - this.x) / this.k;
  },
  invertY: function(y) {
    return (y - this.y) / this.k;
  },
  rescaleX: function(x) {
    return x.copy().domain(x.range().map(this.invertX, this).map(x.invert, x));
  },
  rescaleY: function(y) {
    return y.copy().domain(y.range().map(this.invertY, this).map(y.invert, y));
  },
  toString: function() {
    return "translate(" + this.x + "," + this.y + ") scale(" + this.k + ")";
  }
};
var identity2 = new Transform(1, 0, 0);
transform.prototype = Transform.prototype;
function transform(node) {
  while (!node.__zoom) if (!(node = node.parentNode)) return identity2;
  return node.__zoom;
}
function nopropagation2(event) {
  event.stopImmediatePropagation();
}
function noevent2(event) {
  event.preventDefault();
  event.stopImmediatePropagation();
}
function defaultFilter2(event) {
  return (!event.ctrlKey || event.type === "wheel") && !event.button;
}
function defaultExtent() {
  var e = this;
  if (e instanceof SVGElement) {
    e = e.ownerSVGElement || e;
    if (e.hasAttribute("viewBox")) {
      e = e.viewBox.baseVal;
      return [[e.x, e.y], [e.x + e.width, e.y + e.height]];
    }
    return [[0, 0], [e.width.baseVal.value, e.height.baseVal.value]];
  }
  return [[0, 0], [e.clientWidth, e.clientHeight]];
}
function defaultTransform() {
  return this.__zoom || identity2;
}
function defaultWheelDelta(event) {
  return -event.deltaY * (event.deltaMode === 1 ? 0.05 : event.deltaMode ? 1 : 2e-3) * (event.ctrlKey ? 10 : 1);
}
function defaultTouchable2() {
  return navigator.maxTouchPoints || "ontouchstart" in this;
}
function defaultConstrain(transform2, extent, translateExtent) {
  var dx0 = transform2.invertX(extent[0][0]) - translateExtent[0][0], dx1 = transform2.invertX(extent[1][0]) - translateExtent[1][0], dy0 = transform2.invertY(extent[0][1]) - translateExtent[0][1], dy1 = transform2.invertY(extent[1][1]) - translateExtent[1][1];
  return transform2.translate(
    dx1 > dx0 ? (dx0 + dx1) / 2 : Math.min(0, dx0) || Math.max(0, dx1),
    dy1 > dy0 ? (dy0 + dy1) / 2 : Math.min(0, dy0) || Math.max(0, dy1)
  );
}
function zoom2() {
  var filter2 = defaultFilter2, extent = defaultExtent, constrain = defaultConstrain, wheelDelta2 = defaultWheelDelta, touchable = defaultTouchable2, scaleExtent = [0, Infinity], translateExtent = [[-Infinity, -Infinity], [Infinity, Infinity]], duration2 = 250, interpolate2 = zoom, listeners = dispatch("start", "zoom", "end"), touchstarting, touchfirst, touchending, touchDelay = 500, wheelDelay = 150, clickDistance2 = 0, tapDistance = 10;
  function zoom3(selection2) {
    selection2.property("__zoom", defaultTransform).on("wheel.zoom", wheeled, { passive: false }).on("mousedown.zoom", mousedowned).on("dblclick.zoom", dblclicked).filter(touchable).on("touchstart.zoom", touchstarted).on("touchmove.zoom", touchmoved).on("touchend.zoom touchcancel.zoom", touchended).style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
  }
  zoom3.transform = function(collection, transform2, point, event) {
    var selection2 = collection.selection ? collection.selection() : collection;
    selection2.property("__zoom", defaultTransform);
    if (collection !== selection2) {
      schedule2(collection, transform2, point, event);
    } else {
      selection2.interrupt().each(function() {
        gesture(this, arguments).event(event).start().zoom(null, typeof transform2 === "function" ? transform2.apply(this, arguments) : transform2).end();
      });
    }
  };
  zoom3.scaleBy = function(selection2, k, p, event) {
    zoom3.scaleTo(selection2, function() {
      var k0 = this.__zoom.k, k1 = typeof k === "function" ? k.apply(this, arguments) : k;
      return k0 * k1;
    }, p, event);
  };
  zoom3.scaleTo = function(selection2, k, p, event) {
    zoom3.transform(selection2, function() {
      var e = extent.apply(this, arguments), t02 = this.__zoom, p0 = p == null ? centroid(e) : typeof p === "function" ? p.apply(this, arguments) : p, p1 = t02.invert(p0), k1 = typeof k === "function" ? k.apply(this, arguments) : k;
      return constrain(translate(scale(t02, k1), p0, p1), e, translateExtent);
    }, p, event);
  };
  zoom3.translateBy = function(selection2, x, y, event) {
    zoom3.transform(selection2, function() {
      return constrain(this.__zoom.translate(
        typeof x === "function" ? x.apply(this, arguments) : x,
        typeof y === "function" ? y.apply(this, arguments) : y
      ), extent.apply(this, arguments), translateExtent);
    }, null, event);
  };
  zoom3.translateTo = function(selection2, x, y, p, event) {
    zoom3.transform(selection2, function() {
      var e = extent.apply(this, arguments), t = this.__zoom, p0 = p == null ? centroid(e) : typeof p === "function" ? p.apply(this, arguments) : p;
      return constrain(identity2.translate(p0[0], p0[1]).scale(t.k).translate(
        typeof x === "function" ? -x.apply(this, arguments) : -x,
        typeof y === "function" ? -y.apply(this, arguments) : -y
      ), e, translateExtent);
    }, p, event);
  };
  function scale(transform2, k) {
    k = Math.max(scaleExtent[0], Math.min(scaleExtent[1], k));
    return k === transform2.k ? transform2 : new Transform(k, transform2.x, transform2.y);
  }
  function translate(transform2, p0, p1) {
    var x = p0[0] - p1[0] * transform2.k, y = p0[1] - p1[1] * transform2.k;
    return x === transform2.x && y === transform2.y ? transform2 : new Transform(transform2.k, x, y);
  }
  function centroid(extent2) {
    return [(+extent2[0][0] + +extent2[1][0]) / 2, (+extent2[0][1] + +extent2[1][1]) / 2];
  }
  function schedule2(transition2, transform2, point, event) {
    transition2.on("start.zoom", function() {
      gesture(this, arguments).event(event).start();
    }).on("interrupt.zoom end.zoom", function() {
      gesture(this, arguments).event(event).end();
    }).tween("zoom", function() {
      var that = this, args = arguments, g = gesture(that, args).event(event), e = extent.apply(that, args), p = point == null ? centroid(e) : typeof point === "function" ? point.apply(that, args) : point, w = Math.max(e[1][0] - e[0][0], e[1][1] - e[0][1]), a = that.__zoom, b = typeof transform2 === "function" ? transform2.apply(that, args) : transform2, i = interpolate2(a.invert(p).concat(w / a.k), b.invert(p).concat(w / b.k));
      return function(t) {
        if (t === 1) t = b;
        else {
          var l = i(t), k = w / l[2];
          t = new Transform(k, p[0] - l[0] * k, p[1] - l[1] * k);
        }
        g.zoom(null, t);
      };
    });
  }
  function gesture(that, args, clean) {
    return !clean && that.__zooming || new Gesture(that, args);
  }
  function Gesture(that, args) {
    this.that = that;
    this.args = args;
    this.active = 0;
    this.sourceEvent = null;
    this.extent = extent.apply(that, args);
    this.taps = 0;
  }
  Gesture.prototype = {
    event: function(event) {
      if (event) this.sourceEvent = event;
      return this;
    },
    start: function() {
      if (++this.active === 1) {
        this.that.__zooming = this;
        this.emit("start");
      }
      return this;
    },
    zoom: function(key, transform2) {
      if (this.mouse && key !== "mouse") this.mouse[1] = transform2.invert(this.mouse[0]);
      if (this.touch0 && key !== "touch") this.touch0[1] = transform2.invert(this.touch0[0]);
      if (this.touch1 && key !== "touch") this.touch1[1] = transform2.invert(this.touch1[0]);
      this.that.__zoom = transform2;
      this.emit("zoom");
      return this;
    },
    end: function() {
      if (--this.active === 0) {
        delete this.that.__zooming;
        this.emit("end");
      }
      return this;
    },
    emit: function(type) {
      var d = select(this.that).datum();
      listeners.call(
        type,
        this.that,
        new ZoomEvent(type, {
          sourceEvent: this.sourceEvent,
          target: zoom3,
          transform: this.that.__zoom,
          dispatch: listeners
        }),
        d
      );
    }
  };
  function wheeled(event, ...args) {
    if (!filter2.apply(this, arguments)) return;
    var g = gesture(this, args).event(event), t = this.__zoom, k = Math.max(scaleExtent[0], Math.min(scaleExtent[1], t.k * Math.pow(2, wheelDelta2.apply(this, arguments)))), p = pointer(event);
    if (g.wheel) {
      if (g.mouse[0][0] !== p[0] || g.mouse[0][1] !== p[1]) {
        g.mouse[1] = t.invert(g.mouse[0] = p);
      }
      clearTimeout(g.wheel);
    } else if (t.k === k) return;
    else {
      g.mouse = [p, t.invert(p)];
      interrupt(this);
      g.start();
    }
    noevent2(event);
    g.wheel = setTimeout(wheelidled, wheelDelay);
    g.zoom("mouse", constrain(translate(scale(t, k), g.mouse[0], g.mouse[1]), g.extent, translateExtent));
    function wheelidled() {
      g.wheel = null;
      g.end();
    }
  }
  function mousedowned(event, ...args) {
    if (touchending || !filter2.apply(this, arguments)) return;
    var currentTarget = event.currentTarget, g = gesture(this, args, true).event(event), v = select(event.view).on("mousemove.zoom", mousemoved, true).on("mouseup.zoom", mouseupped, true), p = pointer(event, currentTarget), x0 = event.clientX, y0 = event.clientY;
    nodrag(event.view);
    nopropagation2(event);
    g.mouse = [p, this.__zoom.invert(p)];
    interrupt(this);
    g.start();
    function mousemoved(event2) {
      noevent2(event2);
      if (!g.moved) {
        var dx = event2.clientX - x0, dy = event2.clientY - y0;
        g.moved = dx * dx + dy * dy > clickDistance2;
      }
      g.event(event2).zoom("mouse", constrain(translate(g.that.__zoom, g.mouse[0] = pointer(event2, currentTarget), g.mouse[1]), g.extent, translateExtent));
    }
    function mouseupped(event2) {
      v.on("mousemove.zoom mouseup.zoom", null);
      yesdrag(event2.view, g.moved);
      noevent2(event2);
      g.event(event2).end();
    }
  }
  function dblclicked(event, ...args) {
    if (!filter2.apply(this, arguments)) return;
    var t02 = this.__zoom, p0 = pointer(event.changedTouches ? event.changedTouches[0] : event, this), p1 = t02.invert(p0), k1 = t02.k * (event.shiftKey ? 0.5 : 2), t12 = constrain(translate(scale(t02, k1), p0, p1), extent.apply(this, args), translateExtent);
    noevent2(event);
    if (duration2 > 0) select(this).transition().duration(duration2).call(schedule2, t12, p0, event);
    else select(this).call(zoom3.transform, t12, p0, event);
  }
  function touchstarted(event, ...args) {
    if (!filter2.apply(this, arguments)) return;
    var touches = event.touches, n = touches.length, g = gesture(this, args, event.changedTouches.length === n).event(event), started, i, t, p;
    nopropagation2(event);
    for (i = 0; i < n; ++i) {
      t = touches[i], p = pointer(t, this);
      p = [p, this.__zoom.invert(p), t.identifier];
      if (!g.touch0) g.touch0 = p, started = true, g.taps = 1 + !!touchstarting;
      else if (!g.touch1 && g.touch0[2] !== p[2]) g.touch1 = p, g.taps = 0;
    }
    if (touchstarting) touchstarting = clearTimeout(touchstarting);
    if (started) {
      if (g.taps < 2) touchfirst = p[0], touchstarting = setTimeout(function() {
        touchstarting = null;
      }, touchDelay);
      interrupt(this);
      g.start();
    }
  }
  function touchmoved(event, ...args) {
    if (!this.__zooming) return;
    var g = gesture(this, args).event(event), touches = event.changedTouches, n = touches.length, i, t, p, l;
    noevent2(event);
    for (i = 0; i < n; ++i) {
      t = touches[i], p = pointer(t, this);
      if (g.touch0 && g.touch0[2] === t.identifier) g.touch0[0] = p;
      else if (g.touch1 && g.touch1[2] === t.identifier) g.touch1[0] = p;
    }
    t = g.that.__zoom;
    if (g.touch1) {
      var p0 = g.touch0[0], l0 = g.touch0[1], p1 = g.touch1[0], l1 = g.touch1[1], dp = (dp = p1[0] - p0[0]) * dp + (dp = p1[1] - p0[1]) * dp, dl = (dl = l1[0] - l0[0]) * dl + (dl = l1[1] - l0[1]) * dl;
      t = scale(t, Math.sqrt(dp / dl));
      p = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
      l = [(l0[0] + l1[0]) / 2, (l0[1] + l1[1]) / 2];
    } else if (g.touch0) p = g.touch0[0], l = g.touch0[1];
    else return;
    g.zoom("touch", constrain(translate(t, p, l), g.extent, translateExtent));
  }
  function touchended(event, ...args) {
    if (!this.__zooming) return;
    var g = gesture(this, args).event(event), touches = event.changedTouches, n = touches.length, i, t;
    nopropagation2(event);
    if (touchending) clearTimeout(touchending);
    touchending = setTimeout(function() {
      touchending = null;
    }, touchDelay);
    for (i = 0; i < n; ++i) {
      t = touches[i];
      if (g.touch0 && g.touch0[2] === t.identifier) delete g.touch0;
      else if (g.touch1 && g.touch1[2] === t.identifier) delete g.touch1;
    }
    if (g.touch1 && !g.touch0) g.touch0 = g.touch1, delete g.touch1;
    if (g.touch0) g.touch0[1] = this.__zoom.invert(g.touch0[0]);
    else {
      g.end();
      if (g.taps === 2) {
        t = pointer(t, this);
        if (Math.hypot(touchfirst[0] - t[0], touchfirst[1] - t[1]) < tapDistance) {
          var p = select(this).on("dblclick.zoom");
          if (p) p.apply(this, arguments);
        }
      }
    }
  }
  zoom3.wheelDelta = function(_) {
    return arguments.length ? (wheelDelta2 = typeof _ === "function" ? _ : constant4(+_), zoom3) : wheelDelta2;
  };
  zoom3.filter = function(_) {
    return arguments.length ? (filter2 = typeof _ === "function" ? _ : constant4(!!_), zoom3) : filter2;
  };
  zoom3.touchable = function(_) {
    return arguments.length ? (touchable = typeof _ === "function" ? _ : constant4(!!_), zoom3) : touchable;
  };
  zoom3.extent = function(_) {
    return arguments.length ? (extent = typeof _ === "function" ? _ : constant4([[+_[0][0], +_[0][1]], [+_[1][0], +_[1][1]]]), zoom3) : extent;
  };
  zoom3.scaleExtent = function(_) {
    return arguments.length ? (scaleExtent[0] = +_[0], scaleExtent[1] = +_[1], zoom3) : [scaleExtent[0], scaleExtent[1]];
  };
  zoom3.translateExtent = function(_) {
    return arguments.length ? (translateExtent[0][0] = +_[0][0], translateExtent[1][0] = +_[1][0], translateExtent[0][1] = +_[0][1], translateExtent[1][1] = +_[1][1], zoom3) : [[translateExtent[0][0], translateExtent[0][1]], [translateExtent[1][0], translateExtent[1][1]]];
  };
  zoom3.constrain = function(_) {
    return arguments.length ? (constrain = _, zoom3) : constrain;
  };
  zoom3.duration = function(_) {
    return arguments.length ? (duration2 = +_, zoom3) : duration2;
  };
  zoom3.interpolate = function(_) {
    return arguments.length ? (interpolate2 = _, zoom3) : interpolate2;
  };
  zoom3.on = function() {
    var value2 = listeners.on.apply(listeners, arguments);
    return value2 === listeners ? zoom3 : value2;
  };
  zoom3.clickDistance = function(_) {
    return arguments.length ? (clickDistance2 = (_ = +_) * _, zoom3) : Math.sqrt(clickDistance2);
  };
  zoom3.tapDistance = function(_) {
    return arguments.length ? (tapDistance = +_, zoom3) : tapDistance;
  };
  return zoom3;
}

// node_modules/.pnpm/@xyflow+system@0.0.84/node_modules/@xyflow/system/dist/esm/index.js
var errorMessages = {
  error001: (lib = "react") => `Seems like you have not used ${lib === "svelte" ? "SvelteFlowProvider" : "ReactFlowProvider"} as an ancestor. Help: https://${lib}flow.dev/error#001`,
  error002: () => "It looks like you've created a new nodeTypes or edgeTypes object. If this wasn't on purpose please define the nodeTypes/edgeTypes outside of the component or memoize them.",
  error003: (nodeType) => `Node type "${nodeType}" not found. Using fallback type "default".`,
  error004: () => "The parent container needs a width and a height to render the graph.",
  error005: () => "Only child nodes can use a parent extent.",
  error006: () => "Can't create edge. An edge needs a source and a target.",
  error007: (id2) => `The old edge with id=${id2} does not exist.`,
  error009: (type) => `Marker type "${type}" doesn't exist.`,
  error008: (handleType, { id: id2, sourceHandle, targetHandle }) => `Couldn't create edge for ${handleType} handle id: "${handleType === "source" ? sourceHandle : targetHandle}", edge id: ${id2}.`,
  error010: () => "Handle: No node id found. Make sure to only use a Handle inside a custom Node.",
  error011: (edgeType) => `Edge type "${edgeType}" not found. Using fallback type "default".`,
  error012: (id2) => `Node with id "${id2}" does not exist, it may have been removed. This can happen when a node is deleted before the "onNodeClick" handler is called.`,
  error013: (lib = "react") => `It seems that you haven't loaded the styles. Please import '@xyflow/${lib}/dist/style.css' or base.css to make sure everything is working properly.`,
  error014: () => "useNodeConnections: No node ID found. Call useNodeConnections inside a custom Node or provide a node ID.",
  error015: () => "It seems that you are trying to drag a node that is not initialized. Please use onNodesChange as explained in the docs.",
  error016: (id2) => `Edge with id "${id2}" does not exist, it may have been removed. This can happen when an edge is deleted before the "onEdgeClick" handler is called.`
};
var infiniteExtent = [
  [Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY],
  [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]
];
var elementSelectionKeys = ["Enter", " ", "Escape"];
var defaultAriaLabelConfig = {
  "node.a11yDescription.default": "Press enter or space to select a node. Press delete to remove it and escape to cancel.",
  "node.a11yDescription.keyboardDisabled": "Press enter or space to select a node. You can then use the arrow keys to move the node around. Press delete to remove it and escape to cancel.",
  "node.a11yDescription.ariaLiveMessage": ({ direction, x, y }) => `Moved selected node ${direction}. New position, x: ${x}, y: ${y}`,
  "edge.a11yDescription.default": "Press enter or space to select an edge. You can then press delete to remove it or escape to cancel.",
  // Control elements
  "controls.ariaLabel": "Control Panel",
  "controls.zoomIn.ariaLabel": "Zoom In",
  "controls.zoomOut.ariaLabel": "Zoom Out",
  "controls.fitView.ariaLabel": "Fit View",
  "controls.interactive.ariaLabel": "Toggle Interactivity",
  // Mini map
  "minimap.ariaLabel": "Mini Map",
  // Handle
  "handle.ariaLabel": "Handle"
};
var ConnectionMode;
(function(ConnectionMode2) {
  ConnectionMode2["Strict"] = "strict";
  ConnectionMode2["Loose"] = "loose";
})(ConnectionMode || (ConnectionMode = {}));
var PanOnScrollMode;
(function(PanOnScrollMode2) {
  PanOnScrollMode2["Free"] = "free";
  PanOnScrollMode2["Vertical"] = "vertical";
  PanOnScrollMode2["Horizontal"] = "horizontal";
})(PanOnScrollMode || (PanOnScrollMode = {}));
var SelectionMode;
(function(SelectionMode2) {
  SelectionMode2["Partial"] = "partial";
  SelectionMode2["Full"] = "full";
})(SelectionMode || (SelectionMode = {}));
var initialConnection = {
  inProgress: false,
  isValid: null,
  from: null,
  fromHandle: null,
  fromPosition: null,
  fromNode: null,
  to: null,
  toHandle: null,
  toPosition: null,
  toNode: null,
  pointer: null
};
var ConnectionLineType;
(function(ConnectionLineType2) {
  ConnectionLineType2["Bezier"] = "default";
  ConnectionLineType2["Straight"] = "straight";
  ConnectionLineType2["Step"] = "step";
  ConnectionLineType2["SmoothStep"] = "smoothstep";
  ConnectionLineType2["SimpleBezier"] = "simplebezier";
})(ConnectionLineType || (ConnectionLineType = {}));
var MarkerType;
(function(MarkerType2) {
  MarkerType2["Arrow"] = "arrow";
  MarkerType2["ArrowClosed"] = "arrowclosed";
})(MarkerType || (MarkerType = {}));
var Position;
(function(Position2) {
  Position2["Left"] = "left";
  Position2["Top"] = "top";
  Position2["Right"] = "right";
  Position2["Bottom"] = "bottom";
})(Position || (Position = {}));
var oppositePosition = {
  [Position.Left]: Position.Right,
  [Position.Right]: Position.Left,
  [Position.Top]: Position.Bottom,
  [Position.Bottom]: Position.Top
};
var isEdgeBase = (element) => !!element && typeof element === "object" && "id" in element && "source" in element && "target" in element;
var isNodeBase = (element) => !!element && typeof element === "object" && "id" in element && "position" in element && !("source" in element) && !("target" in element);
var isInternalNodeBase = (element) => !!element && typeof element === "object" && "id" in element && "internals" in element && !("source" in element) && !("target" in element);
var getNodePositionWithOrigin = (node, nodeOrigin = [0, 0]) => {
  const { width, height } = getNodeDimensions(node);
  const origin = node.origin ?? nodeOrigin;
  const offsetX = width * origin[0];
  const offsetY = height * origin[1];
  return {
    x: node.position.x - offsetX,
    y: node.position.y - offsetY
  };
};
var getNodesBounds = (nodes, params = { nodeOrigin: [0, 0] }) => {
  if (!params.nodeLookup) {
    console.warn("Please use `getNodesBounds` from `useReactFlow`/`useSvelteFlow` hook to ensure correct values for sub flows. If not possible, you have to provide a nodeLookup to support sub flows.");
  }
  if (nodes.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }
  let hasNode = false;
  const box = nodes.reduce((currBox, nodeOrId) => {
    const isId = typeof nodeOrId === "string";
    let currentNode = !params.nodeLookup && !isId ? nodeOrId : void 0;
    if (params.nodeLookup) {
      currentNode = isId ? params.nodeLookup.get(nodeOrId) : !isInternalNodeBase(nodeOrId) ? params.nodeLookup.get(nodeOrId.id) : nodeOrId;
    }
    if (!currentNode) {
      return currBox;
    }
    hasNode = true;
    return getBoundsOfBoxes(currBox, nodeToBox(currentNode, params.nodeOrigin));
  }, { x: Infinity, y: Infinity, x2: -Infinity, y2: -Infinity });
  return hasNode ? boxToRect(box) : { x: 0, y: 0, width: 0, height: 0 };
};
var getInternalNodesBounds = (nodeLookup, params = {}) => {
  let box = { x: Infinity, y: Infinity, x2: -Infinity, y2: -Infinity };
  let hasVisibleNodes = false;
  nodeLookup.forEach((node) => {
    if (params.filter === void 0 || params.filter(node)) {
      box = getBoundsOfBoxes(box, nodeToBox(node));
      hasVisibleNodes = true;
    }
  });
  return hasVisibleNodes ? boxToRect(box) : { x: 0, y: 0, width: 0, height: 0 };
};
var getNodesInside = (nodes, rect, [tx, ty, tScale] = [0, 0, 1], partially = false, excludeNonSelectableNodes = false) => {
  const paneX = (rect.x - tx) / tScale;
  const paneY = (rect.y - ty) / tScale;
  const paneWidth = rect.width / tScale;
  const paneHeight = rect.height / tScale;
  const visibleNodes = [];
  for (const node of nodes.values()) {
    const { measured, selectable = true, hidden = false } = node;
    if (excludeNonSelectableNodes && !selectable || hidden) {
      continue;
    }
    const width = measured.width ?? node.width ?? node.initialWidth ?? 0;
    const height = measured.height ?? node.height ?? node.initialHeight ?? 0;
    const { x, y } = node.internals.positionAbsolute;
    const overlappingArea = getRectsOverlappingArea(paneX, paneY, paneWidth, paneHeight, x, y, width, height);
    const area = width * height;
    const partiallyVisible = partially && overlappingArea > 0;
    const forceInitialRender = !node.internals.handleBounds;
    const isVisible = forceInitialRender || partiallyVisible || overlappingArea >= area;
    if (isVisible || node.dragging) {
      visibleNodes.push(node);
    }
  }
  return visibleNodes;
};
var getConnectedEdges = (nodes, edges) => {
  const nodeIds = /* @__PURE__ */ new Set();
  nodes.forEach((node) => {
    nodeIds.add(node.id);
  });
  return edges.filter((edge) => nodeIds.has(edge.source) || nodeIds.has(edge.target));
};
function getFitViewNodes(nodeLookup, options) {
  const fitViewNodes = /* @__PURE__ */ new Map();
  const optionNodeIds = options?.nodes ? new Set(options.nodes.map((node) => node.id)) : null;
  nodeLookup.forEach((n) => {
    let isVisible;
    if (options?.includeHiddenNodes) {
      const { width, height } = getNodeDimensions(n);
      isVisible = width > 0 && height > 0;
    } else {
      isVisible = Boolean(n.measured.width && n.measured.height && !n.hidden);
    }
    if (isVisible && (!optionNodeIds || optionNodeIds.has(n.id))) {
      fitViewNodes.set(n.id, n);
    }
  });
  return fitViewNodes;
}
async function fitViewport({ nodes, width, height, panZoom, minZoom, maxZoom }, options) {
  if (nodes.size === 0) {
    return true;
  }
  const nodesToFit = getFitViewNodes(nodes, options);
  const bounds = getInternalNodesBounds(nodesToFit);
  const viewport = getViewportForBounds(bounds, width, height, options?.minZoom ?? minZoom, options?.maxZoom ?? maxZoom, options?.padding ?? 0.1);
  await panZoom.setViewport(viewport, {
    duration: options?.duration,
    ease: options?.ease,
    interpolate: options?.interpolate
  });
  return true;
}
function calculateNodePosition({ nodeId, nextPosition, nodeLookup, nodeOrigin = [0, 0], nodeExtent, onError }) {
  const node = nodeLookup.get(nodeId);
  const parentNode = node.parentId ? nodeLookup.get(node.parentId) : void 0;
  const { x: parentX, y: parentY } = parentNode ? parentNode.internals.positionAbsolute : { x: 0, y: 0 };
  const origin = node.origin ?? nodeOrigin;
  let extent = node.extent || nodeExtent;
  if (node.extent === "parent" && !node.expandParent) {
    if (!parentNode) {
      onError?.("005", errorMessages["error005"]());
    } else {
      const { width: parentWidth, height: parentHeight } = getNodeDimensions(parentNode);
      if (parentWidth && parentHeight) {
        extent = [
          [parentX, parentY],
          [parentX + parentWidth, parentY + parentHeight]
        ];
      }
    }
  } else if (parentNode && isCoordinateExtent(node.extent)) {
    extent = [
      [node.extent[0][0] + parentX, node.extent[0][1] + parentY],
      [node.extent[1][0] + parentX, node.extent[1][1] + parentY]
    ];
  }
  const positionAbsolute = isCoordinateExtent(extent) ? clampPosition(nextPosition, extent, node.measured) : nextPosition;
  if (node.measured.width === void 0 || node.measured.height === void 0) {
    onError?.("015", errorMessages["error015"]());
  }
  return {
    position: {
      x: positionAbsolute.x - parentX + (node.measured.width ?? 0) * origin[0],
      y: positionAbsolute.y - parentY + (node.measured.height ?? 0) * origin[1]
    },
    positionAbsolute
  };
}
async function getElementsToRemove({ nodesToRemove = [], edgesToRemove = [], nodes, edges, onBeforeDelete }) {
  const nodeIds = new Set(nodesToRemove.map((node) => node.id));
  const matchingNodes = [];
  for (const node of nodes) {
    if (node.deletable === false) {
      continue;
    }
    const isIncluded = nodeIds.has(node.id);
    const parentHit = !isIncluded && node.parentId && matchingNodes.find((n) => n.id === node.parentId);
    if (isIncluded || parentHit) {
      matchingNodes.push(node);
    }
  }
  const edgeIds = new Set(edgesToRemove.map((edge) => edge.id));
  const deletableEdges = edges.filter((edge) => edge.deletable !== false);
  const connectedEdges = getConnectedEdges(matchingNodes, deletableEdges);
  const matchingEdges = connectedEdges;
  for (const edge of deletableEdges) {
    const isIncluded = edgeIds.has(edge.id);
    if (isIncluded && !matchingEdges.find((e) => e.id === edge.id)) {
      matchingEdges.push(edge);
    }
  }
  if (!onBeforeDelete) {
    return {
      edges: matchingEdges,
      nodes: matchingNodes
    };
  }
  const onBeforeDeleteResult = await onBeforeDelete({
    nodes: matchingNodes,
    edges: matchingEdges
  });
  if (typeof onBeforeDeleteResult === "boolean") {
    return onBeforeDeleteResult ? { edges: matchingEdges, nodes: matchingNodes } : { edges: [], nodes: [] };
  }
  return onBeforeDeleteResult;
}
var clamp = (val, min = 0, max = 1) => Math.min(Math.max(val, min), max);
var clampPosition = (position = { x: 0, y: 0 }, extent, dimensions) => ({
  x: clamp(position.x, extent[0][0], extent[1][0] - (dimensions?.width ?? 0)),
  y: clamp(position.y, extent[0][1], extent[1][1] - (dimensions?.height ?? 0))
});
function clampPositionToParent(childPosition, childDimensions, parent) {
  const { width: parentWidth, height: parentHeight } = getNodeDimensions(parent);
  const { x: parentX, y: parentY } = parent.internals.positionAbsolute;
  return clampPosition(childPosition, [
    [parentX, parentY],
    [parentX + parentWidth, parentY + parentHeight]
  ], childDimensions);
}
var calcAutoPanVelocity = (value2, min, max) => {
  if (value2 < min) {
    return clamp(Math.abs(value2 - min), 1, min) / min;
  } else if (value2 > max) {
    return -clamp(Math.abs(value2 - max), 1, min) / min;
  }
  return 0;
};
var calcAutoPan = (pos, bounds, speed = 15, distance2 = 40) => {
  const xMovement = calcAutoPanVelocity(pos.x, distance2, bounds.width - distance2) * speed;
  const yMovement = calcAutoPanVelocity(pos.y, distance2, bounds.height - distance2) * speed;
  return [xMovement, yMovement];
};
var getBoundsOfBoxes = (box1, box2) => ({
  x: Math.min(box1.x, box2.x),
  y: Math.min(box1.y, box2.y),
  x2: Math.max(box1.x2, box2.x2),
  y2: Math.max(box1.y2, box2.y2)
});
var rectToBox = ({ x, y, width, height }) => ({
  x,
  y,
  x2: x + width,
  y2: y + height
});
var boxToRect = ({ x, y, x2, y2 }) => ({
  x,
  y,
  width: x2 - x,
  height: y2 - y
});
var nodeToRect = (node, nodeOrigin = [0, 0]) => {
  const { x, y } = isInternalNodeBase(node) ? node.internals.positionAbsolute : getNodePositionWithOrigin(node, nodeOrigin);
  return {
    x,
    y,
    width: node.measured?.width ?? node.width ?? node.initialWidth ?? 0,
    height: node.measured?.height ?? node.height ?? node.initialHeight ?? 0
  };
};
var nodeToBox = (node, nodeOrigin = [0, 0]) => {
  const { x, y } = isInternalNodeBase(node) ? node.internals.positionAbsolute : getNodePositionWithOrigin(node, nodeOrigin);
  return {
    x,
    y,
    x2: x + (node.measured?.width ?? node.width ?? node.initialWidth ?? 0),
    y2: y + (node.measured?.height ?? node.height ?? node.initialHeight ?? 0)
  };
};
var getBoundsOfRects = (rect1, rect2) => boxToRect(getBoundsOfBoxes(rectToBox(rect1), rectToBox(rect2)));
var getRectsOverlappingArea = (aX, aY, aWidth, aHeight, bX, bY, bWidth, bHeight) => {
  const xOverlap = Math.max(0, Math.min(aX + aWidth, bX + bWidth) - Math.max(aX, bX));
  const yOverlap = Math.max(0, Math.min(aY + aHeight, bY + bHeight) - Math.max(aY, bY));
  return Math.ceil(xOverlap * yOverlap);
};
var getOverlappingArea = (rectA, rectB) => getRectsOverlappingArea(rectA.x, rectA.y, rectA.width, rectA.height, rectB.x, rectB.y, rectB.width, rectB.height);
var isRectObject = (obj) => isNumeric(obj.width) && isNumeric(obj.height) && isNumeric(obj.x) && isNumeric(obj.y);
var isNumeric = (n) => !isNaN(n) && isFinite(n);
var createDevWarn = (lib, helpUrl) => (id2, message) => {
  if (true) {
    console.warn(`[${lib}]: ${message} Help: ${helpUrl}error#${id2}`);
  }
};
var snapPosition = (position, snapGrid = [1, 1]) => {
  return {
    x: snapGrid[0] * Math.round(position.x / snapGrid[0]),
    y: snapGrid[1] * Math.round(position.y / snapGrid[1])
  };
};
var pointToRendererPoint = ({ x, y }, [tx, ty, tScale], snapToGrid = false, snapGrid = [1, 1]) => {
  const position = {
    x: (x - tx) / tScale,
    y: (y - ty) / tScale
  };
  return snapToGrid ? snapPosition(position, snapGrid) : position;
};
var rendererPointToPoint = ({ x, y }, [tx, ty, tScale]) => {
  return {
    x: x * tScale + tx,
    y: y * tScale + ty
  };
};
function parsePadding(padding, viewport) {
  if (typeof padding === "number") {
    return Math.floor((viewport - viewport / (1 + padding)) * 0.5);
  }
  if (typeof padding === "string" && padding.endsWith("px")) {
    const paddingValue = parseFloat(padding);
    if (!Number.isNaN(paddingValue)) {
      return Math.floor(paddingValue);
    }
  }
  if (typeof padding === "string" && padding.endsWith("%")) {
    const paddingValue = parseFloat(padding);
    if (!Number.isNaN(paddingValue)) {
      return Math.floor(viewport * paddingValue * 0.01);
    }
  }
  console.error(`The padding value "${padding}" is invalid. Please provide a number or a string with a valid unit (px or %).`);
  return 0;
}
function parsePaddings(padding, width, height) {
  if (typeof padding === "string" || typeof padding === "number") {
    const paddingY = parsePadding(padding, height);
    const paddingX = parsePadding(padding, width);
    return {
      top: paddingY,
      right: paddingX,
      bottom: paddingY,
      left: paddingX,
      x: paddingX * 2,
      y: paddingY * 2
    };
  }
  if (typeof padding === "object") {
    const top = parsePadding(padding.top ?? padding.y ?? 0, height);
    const bottom = parsePadding(padding.bottom ?? padding.y ?? 0, height);
    const left = parsePadding(padding.left ?? padding.x ?? 0, width);
    const right = parsePadding(padding.right ?? padding.x ?? 0, width);
    return { top, right, bottom, left, x: left + right, y: top + bottom };
  }
  return { top: 0, right: 0, bottom: 0, left: 0, x: 0, y: 0 };
}
function calculateAppliedPaddings(bounds, x, y, zoom3, width, height) {
  const { x: left, y: top } = rendererPointToPoint(bounds, [x, y, zoom3]);
  const { x: boundRight, y: boundBottom } = rendererPointToPoint({ x: bounds.x + bounds.width, y: bounds.y + bounds.height }, [x, y, zoom3]);
  const right = width - boundRight;
  const bottom = height - boundBottom;
  return {
    left: Math.floor(left),
    top: Math.floor(top),
    right: Math.floor(right),
    bottom: Math.floor(bottom)
  };
}
var getViewportForBounds = (bounds, width, height, minZoom, maxZoom, padding) => {
  const p = parsePaddings(padding, width, height);
  const xZoom = (width - p.x) / bounds.width;
  const yZoom = (height - p.y) / bounds.height;
  const zoom3 = Math.min(xZoom, yZoom);
  const clampedZoom = clamp(zoom3, minZoom, maxZoom);
  const boundsCenterX = bounds.x + bounds.width / 2;
  const boundsCenterY = bounds.y + bounds.height / 2;
  const x = width / 2 - boundsCenterX * clampedZoom;
  const y = height / 2 - boundsCenterY * clampedZoom;
  const newPadding = calculateAppliedPaddings(bounds, x, y, clampedZoom, width, height);
  const offset = {
    left: Math.min(newPadding.left - p.left, 0),
    top: Math.min(newPadding.top - p.top, 0),
    right: Math.min(newPadding.right - p.right, 0),
    bottom: Math.min(newPadding.bottom - p.bottom, 0)
  };
  return {
    x: x - offset.left + offset.right,
    y: y - offset.top + offset.bottom,
    zoom: clampedZoom
  };
};
var isMacOs = () => typeof navigator !== "undefined" && navigator?.userAgent?.indexOf("Mac") >= 0;
function isCoordinateExtent(extent) {
  return extent !== void 0 && extent !== null && extent !== "parent";
}
function getNodeDimensions(node) {
  return {
    width: node.measured?.width ?? node.width ?? node.initialWidth ?? 0,
    height: node.measured?.height ?? node.height ?? node.initialHeight ?? 0
  };
}
function nodeHasDimensions(node) {
  return (node.measured?.width ?? node.width ?? node.initialWidth) !== void 0 && (node.measured?.height ?? node.height ?? node.initialHeight) !== void 0;
}
function evaluateAbsolutePosition(position, dimensions = { width: 0, height: 0 }, parentId, nodeLookup, nodeOrigin) {
  const positionAbsolute = { ...position };
  const parent = nodeLookup.get(parentId);
  if (parent) {
    const origin = parent.origin || nodeOrigin;
    positionAbsolute.x += parent.internals.positionAbsolute.x - (dimensions.width ?? 0) * origin[0];
    positionAbsolute.y += parent.internals.positionAbsolute.y - (dimensions.height ?? 0) * origin[1];
  }
  return positionAbsolute;
}
function areSetsEqual(a, b) {
  if (a.size !== b.size) {
    return false;
  }
  for (const item of a) {
    if (!b.has(item)) {
      return false;
    }
  }
  return true;
}
function withResolvers() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
function mergeAriaLabelConfig(partial) {
  return { ...defaultAriaLabelConfig, ...partial || {} };
}
function isAttributionVisible(library) {
  if (typeof document === "undefined")
    return true;
  const pane = document.querySelector(`.${library}-flow__pane`);
  if (!pane || !pane.isConnected)
    return true;
  const paneStyle = getComputedStyle(pane);
  if (paneStyle.display === "none")
    return true;
  if (paneStyle.visibility === "hidden" || paneStyle.visibility === "collapse")
    return true;
  if (paneStyle.opacity === "0")
    return true;
  if (paneStyle.width === "0" && paneStyle.height === "0")
    return true;
  const paneRect = pane.getBoundingClientRect();
  if (paneRect.width === 0 && paneRect.height === 0)
    return true;
  const attr = document.querySelector(`.${library}-flow__attribution`);
  if (!attr || !attr.isConnected)
    return false;
  const style2 = getComputedStyle(attr);
  if (style2.display === "none")
    return false;
  if (style2.visibility === "hidden" || style2.visibility === "collapse")
    return false;
  if (style2.opacity === "0")
    return false;
  const rect = attr.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0)
    return false;
  return true;
}
var warningDisplayed = false;
function handleAttributionWarning(library) {
  if (warningDisplayed || false) {
    return;
  }
  warningDisplayed = true;
  const framework = `${library.charAt(0).toUpperCase() + library.slice(1)} Flow`;
  setTimeout(() => {
    if (!isAttributionVisible(library)) {
      console.warn(`${framework}: It seems like you are hiding the attribution. Please only do this when you are subscribed to ${framework} Pro: https://${library}flow.dev/remove-attr
%cYou can ignore this warning if you are subscribed.`, "font-style: italic;");
    }
  }, 1e3);
}
function getConnectionStatus(isValid) {
  return isValid === null ? null : isValid ? "valid" : "invalid";
}
function getPointerPosition(event, { snapGrid = [0, 0], snapToGrid = false, transform: transform2, containerBounds }) {
  const { x, y } = getEventPosition(event);
  const pointerPos = pointToRendererPoint({ x: x - (containerBounds?.left ?? 0), y: y - (containerBounds?.top ?? 0) }, transform2);
  const { x: xSnapped, y: ySnapped } = snapToGrid ? snapPosition(pointerPos, snapGrid) : pointerPos;
  return {
    xSnapped,
    ySnapped,
    ...pointerPos
  };
}
var getDimensions = (node) => ({
  width: node.offsetWidth,
  height: node.offsetHeight
});
var getHostForElement = (element) => element?.getRootNode?.() || window?.document;
var inputTags = ["INPUT", "SELECT", "TEXTAREA"];
function isInputDOMNode(event) {
  const target = event.composedPath?.()?.[0] || event.target;
  if (target?.nodeType !== 1)
    return false;
  const isInput = inputTags.includes(target.nodeName) || target.hasAttribute("contenteditable");
  return isInput || !!target.closest(".nokey");
}
var isMouseEvent = (event) => "clientX" in event;
var getEventPosition = (event, bounds) => {
  const isMouse = isMouseEvent(event);
  const evtX = isMouse ? event.clientX : event.touches?.[0].clientX;
  const evtY = isMouse ? event.clientY : event.touches?.[0].clientY;
  return {
    x: evtX - (bounds?.left ?? 0),
    y: evtY - (bounds?.top ?? 0)
  };
};
var getHandleBounds = (type, nodeElement, nodeBounds, zoom3, nodeId) => {
  const handles = nodeElement.querySelectorAll(`.${type}`);
  if (!handles || !handles.length) {
    return null;
  }
  return Array.from(handles).map((handle) => {
    const handleBounds = handle.getBoundingClientRect();
    return {
      id: handle.getAttribute("data-handleid"),
      type,
      nodeId,
      position: handle.getAttribute("data-handlepos"),
      x: (handleBounds.left - nodeBounds.left) / zoom3,
      y: (handleBounds.top - nodeBounds.top) / zoom3,
      ...getDimensions(handle)
    };
  });
};
function getBezierEdgeCenter({ sourceX, sourceY, targetX, targetY, sourceControlX, sourceControlY, targetControlX, targetControlY }) {
  const centerX = sourceX * 0.125 + sourceControlX * 0.375 + targetControlX * 0.375 + targetX * 0.125;
  const centerY = sourceY * 0.125 + sourceControlY * 0.375 + targetControlY * 0.375 + targetY * 0.125;
  const offsetX = Math.abs(centerX - sourceX);
  const offsetY = Math.abs(centerY - sourceY);
  return [centerX, centerY, offsetX, offsetY];
}
function calculateControlOffset(distance2, curvature) {
  if (distance2 >= 0) {
    return 0.5 * distance2;
  }
  return curvature * 25 * Math.sqrt(-distance2);
}
function getControlWithCurvature({ pos, x1, y1, x2, y2, c }) {
  switch (pos) {
    case Position.Left:
      return [x1 - calculateControlOffset(x1 - x2, c), y1];
    case Position.Right:
      return [x1 + calculateControlOffset(x2 - x1, c), y1];
    case Position.Top:
      return [x1, y1 - calculateControlOffset(y1 - y2, c)];
    case Position.Bottom:
      return [x1, y1 + calculateControlOffset(y2 - y1, c)];
  }
}
function getBezierPath({ sourceX, sourceY, sourcePosition = Position.Bottom, targetX, targetY, targetPosition = Position.Top, curvature = 0.25 }) {
  const [sourceControlX, sourceControlY] = getControlWithCurvature({
    pos: sourcePosition,
    x1: sourceX,
    y1: sourceY,
    x2: targetX,
    y2: targetY,
    c: curvature
  });
  const [targetControlX, targetControlY] = getControlWithCurvature({
    pos: targetPosition,
    x1: targetX,
    y1: targetY,
    x2: sourceX,
    y2: sourceY,
    c: curvature
  });
  const [labelX, labelY, offsetX, offsetY] = getBezierEdgeCenter({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourceControlX,
    sourceControlY,
    targetControlX,
    targetControlY
  });
  return [
    `M${sourceX},${sourceY} C${sourceControlX},${sourceControlY} ${targetControlX},${targetControlY} ${targetX},${targetY}`,
    labelX,
    labelY,
    offsetX,
    offsetY
  ];
}
function getEdgeCenter({ sourceX, sourceY, targetX, targetY }) {
  const xOffset = Math.abs(targetX - sourceX) / 2;
  const centerX = targetX < sourceX ? targetX + xOffset : targetX - xOffset;
  const yOffset = Math.abs(targetY - sourceY) / 2;
  const centerY = targetY < sourceY ? targetY + yOffset : targetY - yOffset;
  return [centerX, centerY, xOffset, yOffset];
}
function getElevatedEdgeZIndex({ sourceNode, targetNode, selected: selected2 = false, zIndex = 0, elevateOnSelect = false, zIndexMode = "basic" }) {
  if (zIndexMode === "manual") {
    return zIndex;
  }
  const edgeZ = elevateOnSelect && selected2 ? zIndex + 1e3 : zIndex;
  const nodeZ = Math.max(sourceNode.parentId || elevateOnSelect && sourceNode.selected ? sourceNode.internals.z : 0, targetNode.parentId || elevateOnSelect && targetNode.selected ? targetNode.internals.z : 0);
  return edgeZ + nodeZ;
}
function isEdgeVisible({ sourceNode, targetNode, width, height, transform: transform2 }) {
  const edgeBox = getBoundsOfBoxes(nodeToBox(sourceNode), nodeToBox(targetNode));
  if (edgeBox.x === edgeBox.x2) {
    edgeBox.x2 += 1;
  }
  if (edgeBox.y === edgeBox.y2) {
    edgeBox.y2 += 1;
  }
  const viewRect = {
    x: -transform2[0] / transform2[2],
    y: -transform2[1] / transform2[2],
    width: width / transform2[2],
    height: height / transform2[2]
  };
  return getOverlappingArea(viewRect, boxToRect(edgeBox)) > 0;
}
var getEdgeId = ({ source, sourceHandle, target, targetHandle }) => `xy-edge__${source}${sourceHandle || ""}-${target}${targetHandle || ""}`;
var connectionExists = (edge, edges) => {
  return edges.some((el) => el.source === edge.source && el.target === edge.target && (el.sourceHandle === edge.sourceHandle || !el.sourceHandle && !edge.sourceHandle) && (el.targetHandle === edge.targetHandle || !el.targetHandle && !edge.targetHandle));
};
var addEdge = (edgeParams, edges, options = {}) => {
  if (!edgeParams.source || !edgeParams.target) {
    options.onError?.("006", errorMessages["error006"]());
    return edges;
  }
  const edgeIdGenerator = options.getEdgeId || getEdgeId;
  let edge;
  if (isEdgeBase(edgeParams)) {
    edge = { ...edgeParams };
  } else {
    edge = {
      ...edgeParams,
      id: edgeIdGenerator(edgeParams)
    };
  }
  if (connectionExists(edge, edges)) {
    return edges;
  }
  if (edge.sourceHandle === null) {
    delete edge.sourceHandle;
  }
  if (edge.targetHandle === null) {
    delete edge.targetHandle;
  }
  return edges.concat(edge);
};
function getStraightPath({ sourceX, sourceY, targetX, targetY }) {
  const [labelX, labelY, offsetX, offsetY] = getEdgeCenter({
    sourceX,
    sourceY,
    targetX,
    targetY
  });
  return [`M ${sourceX},${sourceY}L ${targetX},${targetY}`, labelX, labelY, offsetX, offsetY];
}
var handleDirections = {
  [Position.Left]: { x: -1, y: 0 },
  [Position.Right]: { x: 1, y: 0 },
  [Position.Top]: { x: 0, y: -1 },
  [Position.Bottom]: { x: 0, y: 1 }
};
var getDirection = ({ source, sourcePosition = Position.Bottom, target }) => {
  if (sourcePosition === Position.Left || sourcePosition === Position.Right) {
    return source.x < target.x ? { x: 1, y: 0 } : { x: -1, y: 0 };
  }
  return source.y < target.y ? { x: 0, y: 1 } : { x: 0, y: -1 };
};
var distance = (a, b) => Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
var isBetween = (a, b, c) => a.x === b.x && b.x === c.x && (b.y - a.y) * (c.y - b.y) >= 0 || a.y === b.y && b.y === c.y && (b.x - a.x) * (c.x - b.x) >= 0;
function getPoints({ source, sourcePosition = Position.Bottom, target, targetPosition = Position.Top, center, offset, stepPosition }) {
  const sourceDir = handleDirections[sourcePosition];
  const targetDir = handleDirections[targetPosition];
  const sourceGapped = { x: source.x + sourceDir.x * offset, y: source.y + sourceDir.y * offset };
  const targetGapped = { x: target.x + targetDir.x * offset, y: target.y + targetDir.y * offset };
  const dir = getDirection({
    source: sourceGapped,
    sourcePosition,
    target: targetGapped
  });
  const dirAccessor = dir.x !== 0 ? "x" : "y";
  const currDir = dir[dirAccessor];
  let points = [];
  let centerX, centerY;
  const sourceGapOffset = { x: 0, y: 0 };
  const targetGapOffset = { x: 0, y: 0 };
  const [, , defaultOffsetX, defaultOffsetY] = getEdgeCenter({
    sourceX: source.x,
    sourceY: source.y,
    targetX: target.x,
    targetY: target.y
  });
  if (sourceDir[dirAccessor] * targetDir[dirAccessor] === -1) {
    if (dirAccessor === "x") {
      centerX = center.x ?? sourceGapped.x + (targetGapped.x - sourceGapped.x) * stepPosition;
      centerY = center.y ?? (sourceGapped.y + targetGapped.y) / 2;
    } else {
      centerX = center.x ?? (sourceGapped.x + targetGapped.x) / 2;
      centerY = center.y ?? sourceGapped.y + (targetGapped.y - sourceGapped.y) * stepPosition;
    }
    const verticalSplit = [
      { x: centerX, y: sourceGapped.y },
      { x: centerX, y: targetGapped.y }
    ];
    const horizontalSplit = [
      { x: sourceGapped.x, y: centerY },
      { x: targetGapped.x, y: centerY }
    ];
    if (sourceDir[dirAccessor] === currDir) {
      points = dirAccessor === "x" ? verticalSplit : horizontalSplit;
    } else {
      points = dirAccessor === "x" ? horizontalSplit : verticalSplit;
    }
  } else {
    const sourceTarget = [{ x: sourceGapped.x, y: targetGapped.y }];
    const targetSource = [{ x: targetGapped.x, y: sourceGapped.y }];
    if (dirAccessor === "x") {
      points = sourceDir.x === currDir ? targetSource : sourceTarget;
    } else {
      points = sourceDir.y === currDir ? sourceTarget : targetSource;
    }
    if (sourcePosition === targetPosition) {
      const diff = Math.abs(source[dirAccessor] - target[dirAccessor]);
      if (diff <= offset) {
        const gapOffset = Math.min(offset - 1, offset - diff);
        if (sourceDir[dirAccessor] === currDir) {
          sourceGapOffset[dirAccessor] = (sourceGapped[dirAccessor] > source[dirAccessor] ? -1 : 1) * gapOffset;
        } else {
          targetGapOffset[dirAccessor] = (targetGapped[dirAccessor] > target[dirAccessor] ? -1 : 1) * gapOffset;
        }
      }
    }
    if (sourcePosition !== targetPosition) {
      const dirAccessorOpposite = dirAccessor === "x" ? "y" : "x";
      const isSameDir = sourceDir[dirAccessor] === targetDir[dirAccessorOpposite];
      const sourceGtTargetOppo = sourceGapped[dirAccessorOpposite] > targetGapped[dirAccessorOpposite];
      const sourceLtTargetOppo = sourceGapped[dirAccessorOpposite] < targetGapped[dirAccessorOpposite];
      const flipSourceTarget = sourceDir[dirAccessor] === 1 && (!isSameDir && sourceGtTargetOppo || isSameDir && sourceLtTargetOppo) || sourceDir[dirAccessor] !== 1 && (!isSameDir && sourceLtTargetOppo || isSameDir && sourceGtTargetOppo);
      if (flipSourceTarget) {
        points = dirAccessor === "x" ? sourceTarget : targetSource;
      }
    }
    const sourceGapPoint = { x: sourceGapped.x + sourceGapOffset.x, y: sourceGapped.y + sourceGapOffset.y };
    const targetGapPoint = { x: targetGapped.x + targetGapOffset.x, y: targetGapped.y + targetGapOffset.y };
    const maxXDistance = Math.max(Math.abs(sourceGapPoint.x - points[0].x), Math.abs(targetGapPoint.x - points[0].x));
    const maxYDistance = Math.max(Math.abs(sourceGapPoint.y - points[0].y), Math.abs(targetGapPoint.y - points[0].y));
    if (maxXDistance >= maxYDistance) {
      centerX = (sourceGapPoint.x + targetGapPoint.x) / 2;
      centerY = points[0].y;
    } else {
      centerX = points[0].x;
      centerY = (sourceGapPoint.y + targetGapPoint.y) / 2;
    }
  }
  const gappedSource = { x: sourceGapped.x + sourceGapOffset.x, y: sourceGapped.y + sourceGapOffset.y };
  const gappedTarget = { x: targetGapped.x + targetGapOffset.x, y: targetGapped.y + targetGapOffset.y };
  const pathPoints = [];
  for (const point of [source, gappedSource, ...points, gappedTarget, target]) {
    const [a, b] = pathPoints.slice(-2);
    if (b && isBetween(a, b, point)) {
      pathPoints.pop();
    }
    pathPoints.push(point);
  }
  return [pathPoints, centerX, centerY, defaultOffsetX, defaultOffsetY];
}
function getBend(a, b, c, size) {
  const bendSize = Math.min(distance(a, b) / 2, distance(b, c) / 2, size);
  const { x, y } = b;
  if (a.x === x && x === c.x || a.y === y && y === c.y) {
    return `L${x} ${y}`;
  }
  if (a.y === y) {
    const xDir2 = a.x < c.x ? -1 : 1;
    const yDir2 = a.y < c.y ? 1 : -1;
    return `L ${x + bendSize * xDir2},${y}Q ${x},${y} ${x},${y + bendSize * yDir2}`;
  }
  const xDir = a.x < c.x ? 1 : -1;
  const yDir = a.y < c.y ? -1 : 1;
  return `L ${x},${y + bendSize * yDir}Q ${x},${y} ${x + bendSize * xDir},${y}`;
}
function getSmoothStepPath({ sourceX, sourceY, sourcePosition = Position.Bottom, targetX, targetY, targetPosition = Position.Top, borderRadius = 5, centerX, centerY, offset = 20, stepPosition = 0.5 }) {
  const [points, labelX, labelY, offsetX, offsetY] = getPoints({
    source: { x: sourceX, y: sourceY },
    sourcePosition,
    target: { x: targetX, y: targetY },
    targetPosition,
    center: { x: centerX, y: centerY },
    offset,
    stepPosition
  });
  let path = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    path += getBend(points[i - 1], points[i], points[i + 1], borderRadius);
  }
  path += `L${points[points.length - 1].x} ${points[points.length - 1].y}`;
  return [path, labelX, labelY, offsetX, offsetY];
}
function isNodeInitialized(node) {
  return node && !!(node.internals.handleBounds || node.handles?.length) && !!(node.measured.width || node.width || node.initialWidth);
}
function getEdgePosition(params) {
  const { sourceNode, targetNode } = params;
  if (!isNodeInitialized(sourceNode) || !isNodeInitialized(targetNode)) {
    return null;
  }
  const sourceHandleBounds = sourceNode.internals.handleBounds || toHandleBounds(sourceNode.handles);
  const targetHandleBounds = targetNode.internals.handleBounds || toHandleBounds(targetNode.handles);
  const sourceHandle = getHandle$1(sourceHandleBounds?.source ?? [], params.sourceHandle);
  const targetHandle = getHandle$1(
    // when connection type is loose we can define all handles as sources and connect source -> source
    params.connectionMode === ConnectionMode.Strict ? targetHandleBounds?.target ?? [] : (targetHandleBounds?.target ?? []).concat(targetHandleBounds?.source ?? []),
    params.targetHandle
  );
  if (!sourceHandle || !targetHandle) {
    params.onError?.("008", errorMessages["error008"](!sourceHandle ? "source" : "target", {
      id: params.id,
      sourceHandle: params.sourceHandle,
      targetHandle: params.targetHandle
    }));
    return null;
  }
  const sourcePosition = sourceHandle?.position || Position.Bottom;
  const targetPosition = targetHandle?.position || Position.Top;
  const source = getHandlePosition(sourceNode, sourceHandle, sourcePosition);
  const target = getHandlePosition(targetNode, targetHandle, targetPosition);
  return {
    sourceX: source.x,
    sourceY: source.y,
    targetX: target.x,
    targetY: target.y,
    sourcePosition,
    targetPosition
  };
}
function toHandleBounds(handles) {
  if (!handles) {
    return null;
  }
  const source = [];
  const target = [];
  for (const handle of handles) {
    handle.width = handle.width ?? 1;
    handle.height = handle.height ?? 1;
    if (handle.type === "source") {
      source.push(handle);
    } else if (handle.type === "target") {
      target.push(handle);
    }
  }
  return {
    source,
    target
  };
}
function getHandlePosition(node, handle, fallbackPosition = Position.Left, center = false) {
  const x = (handle?.x ?? 0) + node.internals.positionAbsolute.x;
  const y = (handle?.y ?? 0) + node.internals.positionAbsolute.y;
  const { width, height } = handle ?? getNodeDimensions(node);
  if (center) {
    return { x: x + width / 2, y: y + height / 2 };
  }
  const position = handle?.position ?? fallbackPosition;
  switch (position) {
    case Position.Top:
      return { x: x + width / 2, y };
    case Position.Right:
      return { x: x + width, y: y + height / 2 };
    case Position.Bottom:
      return { x: x + width / 2, y: y + height };
    case Position.Left:
      return { x, y: y + height / 2 };
  }
}
function getHandle$1(bounds, handleId) {
  if (!bounds) {
    return null;
  }
  return (!handleId ? bounds[0] : bounds.find((d) => d.id === handleId)) || null;
}
function getMarkerId(marker, id2) {
  if (!marker) {
    return "";
  }
  if (typeof marker === "string") {
    return marker;
  }
  const idPrefix = id2 ? `${id2}__` : "";
  return `${idPrefix}${Object.keys(marker).sort().map((key) => `${key}=${marker[key]}`).join("&")}`;
}
function createMarkerIds(edges, { id: id2, defaultColor, defaultMarkerStart, defaultMarkerEnd }) {
  const ids = /* @__PURE__ */ new Set();
  return edges.reduce((markers, edge) => {
    [edge.markerStart || defaultMarkerStart, edge.markerEnd || defaultMarkerEnd].forEach((marker) => {
      if (marker && typeof marker === "object") {
        const markerId = getMarkerId(marker, id2);
        if (!ids.has(markerId)) {
          markers.push({ id: markerId, color: marker.color || defaultColor, ...marker });
          ids.add(markerId);
        }
      }
    });
    return markers;
  }, []).sort((a, b) => a.id.localeCompare(b.id));
}
var SELECTED_NODE_Z = 1e3;
var ROOT_PARENT_Z_INCREMENT = 10;
var defaultOptions = {
  nodeOrigin: [0, 0],
  nodeExtent: infiniteExtent,
  elevateNodesOnSelect: true,
  zIndexMode: "basic",
  defaults: {}
};
var adoptUserNodesDefaultOptions = {
  ...defaultOptions,
  checkEquality: true
};
function mergeObjects(base, incoming) {
  const result = { ...base };
  for (const key in incoming) {
    if (incoming[key] !== void 0) {
      result[key] = incoming[key];
    }
  }
  return result;
}
function updateAbsolutePositions(nodeLookup, parentLookup, options) {
  const _options = mergeObjects(defaultOptions, options);
  for (const node of nodeLookup.values()) {
    if (node.parentId) {
      updateChildNode(node, nodeLookup, parentLookup, _options);
    } else {
      const positionWithOrigin = getNodePositionWithOrigin(node, _options.nodeOrigin);
      const extent = isCoordinateExtent(node.extent) ? node.extent : _options.nodeExtent;
      const clampedPosition = clampPosition(positionWithOrigin, extent, getNodeDimensions(node));
      node.internals.positionAbsolute = clampedPosition;
    }
  }
}
function parseHandles(userNode, internalNode) {
  if (!userNode.handles) {
    return !userNode.measured ? void 0 : internalNode?.internals.handleBounds;
  }
  const source = [];
  const target = [];
  for (const handle of userNode.handles) {
    const handleBounds = {
      id: handle.id,
      width: handle.width ?? 1,
      height: handle.height ?? 1,
      nodeId: userNode.id,
      x: handle.x,
      y: handle.y,
      position: handle.position,
      type: handle.type
    };
    if (handle.type === "source") {
      source.push(handleBounds);
    } else if (handle.type === "target") {
      target.push(handleBounds);
    }
  }
  return {
    source,
    target
  };
}
function isManualZIndexMode(zIndexMode) {
  return zIndexMode === "manual";
}
function adoptUserNodes(nodes, nodeLookup, parentLookup, options = {}) {
  const _options = mergeObjects(adoptUserNodesDefaultOptions, options);
  const rootParentIndex = { i: 0 };
  const tmpLookup = new Map(nodeLookup);
  const selectedNodeZ = _options?.elevateNodesOnSelect && !isManualZIndexMode(_options.zIndexMode) ? SELECTED_NODE_Z : 0;
  let nodesInitialized = nodes.length > 0;
  let hasSelectedNodes = false;
  nodeLookup.clear();
  parentLookup.clear();
  for (const userNode of nodes) {
    let internalNode = tmpLookup.get(userNode.id);
    if (_options.checkEquality && userNode === internalNode?.internals.userNode) {
      nodeLookup.set(userNode.id, internalNode);
    } else {
      const positionWithOrigin = getNodePositionWithOrigin(userNode, _options.nodeOrigin);
      const extent = isCoordinateExtent(userNode.extent) ? userNode.extent : _options.nodeExtent;
      const clampedPosition = clampPosition(positionWithOrigin, extent, getNodeDimensions(userNode));
      internalNode = {
        ..._options.defaults,
        ...userNode,
        measured: {
          width: userNode.measured?.width,
          height: userNode.measured?.height
        },
        internals: {
          positionAbsolute: clampedPosition,
          // if user re-initializes the node or removes `measured` for whatever reason, we reset the handleBounds so that the node gets re-measured
          handleBounds: parseHandles(userNode, internalNode),
          z: calculateZ(userNode, selectedNodeZ, _options.zIndexMode),
          userNode
        }
      };
      nodeLookup.set(userNode.id, internalNode);
    }
    if ((internalNode.measured === void 0 || internalNode.measured.width === void 0 || internalNode.measured.height === void 0) && !internalNode.hidden) {
      nodesInitialized = false;
    }
    if (userNode.parentId) {
      updateChildNode(internalNode, nodeLookup, parentLookup, options, rootParentIndex);
    }
    hasSelectedNodes ||= userNode.selected ?? false;
  }
  return { nodesInitialized, hasSelectedNodes };
}
function updateParentLookup(node, parentLookup) {
  if (!node.parentId) {
    return;
  }
  const childNodes = parentLookup.get(node.parentId);
  if (childNodes) {
    childNodes.set(node.id, node);
  } else {
    parentLookup.set(node.parentId, /* @__PURE__ */ new Map([[node.id, node]]));
  }
}
function updateChildNode(node, nodeLookup, parentLookup, options, rootParentIndex) {
  const { elevateNodesOnSelect, nodeOrigin, nodeExtent, zIndexMode } = mergeObjects(defaultOptions, options);
  const parentId = node.parentId;
  const parentNode = nodeLookup.get(parentId);
  if (!parentNode) {
    console.warn(`Parent node ${parentId} not found. Please make sure that parent nodes are in front of their child nodes in the nodes array.`);
    return;
  }
  updateParentLookup(node, parentLookup);
  if (rootParentIndex && !parentNode.parentId && parentNode.internals.rootParentIndex === void 0 && zIndexMode === "auto") {
    parentNode.internals.rootParentIndex = ++rootParentIndex.i;
    parentNode.internals.z = parentNode.internals.z + rootParentIndex.i * ROOT_PARENT_Z_INCREMENT;
  }
  if (rootParentIndex && parentNode.internals.rootParentIndex !== void 0) {
    rootParentIndex.i = parentNode.internals.rootParentIndex;
  }
  const selectedNodeZ = elevateNodesOnSelect && !isManualZIndexMode(zIndexMode) ? SELECTED_NODE_Z : 0;
  const { x, y, z } = calculateChildXYZ(node, parentNode, nodeOrigin, nodeExtent, selectedNodeZ, zIndexMode);
  const { positionAbsolute } = node.internals;
  const positionChanged = x !== positionAbsolute.x || y !== positionAbsolute.y;
  if (positionChanged || z !== node.internals.z) {
    nodeLookup.set(node.id, {
      ...node,
      internals: {
        ...node.internals,
        positionAbsolute: positionChanged ? { x, y } : positionAbsolute,
        z
      }
    });
  }
}
function calculateZ(node, selectedNodeZ, zIndexMode) {
  const zIndex = isNumeric(node.zIndex) ? node.zIndex : 0;
  if (isManualZIndexMode(zIndexMode)) {
    return zIndex;
  }
  return zIndex + (node.selected ? selectedNodeZ : 0);
}
function calculateChildXYZ(childNode, parentNode, nodeOrigin, nodeExtent, selectedNodeZ, zIndexMode) {
  const { x: parentX, y: parentY } = parentNode.internals.positionAbsolute;
  const childDimensions = getNodeDimensions(childNode);
  const positionWithOrigin = getNodePositionWithOrigin(childNode, nodeOrigin);
  const clampedPosition = isCoordinateExtent(childNode.extent) ? clampPosition(positionWithOrigin, childNode.extent, childDimensions) : positionWithOrigin;
  let absolutePosition = clampPosition({ x: parentX + clampedPosition.x, y: parentY + clampedPosition.y }, nodeExtent, childDimensions);
  if (childNode.extent === "parent") {
    absolutePosition = clampPositionToParent(absolutePosition, childDimensions, parentNode);
  }
  const childZ = calculateZ(childNode, selectedNodeZ, zIndexMode);
  const parentZ = parentNode.internals.z ?? 0;
  return {
    x: absolutePosition.x,
    y: absolutePosition.y,
    z: parentZ >= childZ ? parentZ + 1 : childZ
  };
}
function handleExpandParent(children2, nodeLookup, parentLookup, nodeOrigin = [0, 0]) {
  const changes = [];
  const parentExpansions = /* @__PURE__ */ new Map();
  for (const child of children2) {
    const parent = nodeLookup.get(child.parentId);
    if (!parent) {
      continue;
    }
    const parentRect = parentExpansions.get(child.parentId)?.expandedRect ?? nodeToRect(parent);
    const expandedRect = getBoundsOfRects(parentRect, child.rect);
    parentExpansions.set(child.parentId, { expandedRect, parent });
  }
  if (parentExpansions.size > 0) {
    parentExpansions.forEach(({ expandedRect, parent }, parentId) => {
      const positionAbsolute = parent.internals.positionAbsolute;
      const dimensions = getNodeDimensions(parent);
      const origin = parent.origin ?? nodeOrigin;
      const xChange = expandedRect.x < positionAbsolute.x ? Math.round(Math.abs(positionAbsolute.x - expandedRect.x)) : 0;
      const yChange = expandedRect.y < positionAbsolute.y ? Math.round(Math.abs(positionAbsolute.y - expandedRect.y)) : 0;
      const newWidth = Math.max(dimensions.width, Math.round(expandedRect.width));
      const newHeight = Math.max(dimensions.height, Math.round(expandedRect.height));
      const widthChange = (newWidth - dimensions.width) * origin[0];
      const heightChange = (newHeight - dimensions.height) * origin[1];
      if (xChange > 0 || yChange > 0 || widthChange || heightChange) {
        changes.push({
          id: parentId,
          type: "position",
          position: {
            x: parent.position.x - xChange + widthChange,
            y: parent.position.y - yChange + heightChange
          }
        });
        parentLookup.get(parentId)?.forEach((childNode) => {
          if (!children2.some((child) => child.id === childNode.id)) {
            changes.push({
              id: childNode.id,
              type: "position",
              position: {
                x: childNode.position.x + xChange,
                y: childNode.position.y + yChange
              }
            });
          }
        });
      }
      if (dimensions.width < expandedRect.width || dimensions.height < expandedRect.height || xChange || yChange) {
        changes.push({
          id: parentId,
          type: "dimensions",
          setAttributes: true,
          dimensions: {
            width: newWidth + (xChange ? origin[0] * xChange - widthChange : 0),
            height: newHeight + (yChange ? origin[1] * yChange - heightChange : 0)
          }
        });
      }
    });
  }
  return changes;
}
function updateNodeInternals(updates, nodeLookup, parentLookup, domNode, nodeOrigin, nodeExtent, zIndexMode) {
  const viewportNode = domNode?.querySelector(".xyflow__viewport");
  let updatedInternals = false;
  if (!viewportNode) {
    return { changes: [], updatedInternals };
  }
  const changes = [];
  const style2 = window.getComputedStyle(viewportNode);
  const { m22: zoom3 } = new window.DOMMatrixReadOnly(style2.transform);
  const parentExpandChildren = [];
  for (const update of updates.values()) {
    const node = nodeLookup.get(update.id);
    if (!node) {
      continue;
    }
    if (node.hidden) {
      nodeLookup.set(node.id, {
        ...node,
        internals: {
          ...node.internals,
          handleBounds: void 0
        }
      });
      updatedInternals = true;
      continue;
    }
    const dimensions = getDimensions(update.nodeElement);
    const dimensionChanged = node.measured.width !== dimensions.width || node.measured.height !== dimensions.height;
    const doUpdate = !!(dimensions.width && dimensions.height && (dimensionChanged || !node.internals.handleBounds || update.force));
    if (doUpdate) {
      const nodeBounds = update.nodeElement.getBoundingClientRect();
      const extent = isCoordinateExtent(node.extent) ? node.extent : nodeExtent;
      let { positionAbsolute } = node.internals;
      if (node.parentId && node.extent === "parent") {
        const parentNode = nodeLookup.get(node.parentId);
        if (parentNode) {
          positionAbsolute = clampPositionToParent(positionAbsolute, dimensions, parentNode);
        }
      } else if (extent) {
        positionAbsolute = clampPosition(positionAbsolute, extent, dimensions);
      }
      const newNode = {
        ...node,
        measured: dimensions,
        internals: {
          ...node.internals,
          positionAbsolute,
          handleBounds: {
            source: getHandleBounds("source", update.nodeElement, nodeBounds, zoom3, node.id),
            target: getHandleBounds("target", update.nodeElement, nodeBounds, zoom3, node.id)
          }
        }
      };
      nodeLookup.set(node.id, newNode);
      if (node.parentId) {
        updateChildNode(newNode, nodeLookup, parentLookup, { nodeOrigin, zIndexMode });
      }
      updatedInternals = true;
      if (dimensionChanged) {
        changes.push({
          id: node.id,
          type: "dimensions",
          dimensions
        });
        if (node.expandParent && node.parentId) {
          parentExpandChildren.push({
            id: node.id,
            parentId: node.parentId,
            rect: nodeToRect(newNode, nodeOrigin)
          });
        }
      }
    }
  }
  if (parentExpandChildren.length > 0) {
    const parentExpandChanges = handleExpandParent(parentExpandChildren, nodeLookup, parentLookup, nodeOrigin);
    changes.push(...parentExpandChanges);
  }
  return { changes, updatedInternals };
}
async function panBy({ delta, panZoom, transform: transform2, translateExtent, width, height }) {
  if (!panZoom || !delta.x && !delta.y) {
    return false;
  }
  const nextViewport = await panZoom.setViewportConstrained({
    x: transform2[0] + delta.x,
    y: transform2[1] + delta.y,
    zoom: transform2[2]
  }, [
    [0, 0],
    [width, height]
  ], translateExtent);
  const transformChanged = !!nextViewport && (nextViewport.x !== transform2[0] || nextViewport.y !== transform2[1] || nextViewport.k !== transform2[2]);
  return transformChanged;
}
function addConnectionToLookup(type, connection, connectionKey, connectionLookup, nodeId, handleId) {
  let key = nodeId;
  const nodeMap = connectionLookup.get(key) || /* @__PURE__ */ new Map();
  connectionLookup.set(key, nodeMap.set(connectionKey, connection));
  key = `${nodeId}-${type}`;
  const typeMap = connectionLookup.get(key) || /* @__PURE__ */ new Map();
  connectionLookup.set(key, typeMap.set(connectionKey, connection));
  if (handleId) {
    key = `${nodeId}-${type}-${handleId}`;
    const handleMap = connectionLookup.get(key) || /* @__PURE__ */ new Map();
    connectionLookup.set(key, handleMap.set(connectionKey, connection));
  }
}
function updateConnectionLookup(connectionLookup, edgeLookup, edges) {
  connectionLookup.clear();
  edgeLookup.clear();
  for (const edge of edges) {
    const { source: sourceNode, target: targetNode, sourceHandle = null, targetHandle = null } = edge;
    const connection = { edgeId: edge.id, source: sourceNode, target: targetNode, sourceHandle, targetHandle };
    const sourceKey = `${sourceNode}-${sourceHandle}--${targetNode}-${targetHandle}`;
    const targetKey = `${targetNode}-${targetHandle}--${sourceNode}-${sourceHandle}`;
    addConnectionToLookup("source", connection, targetKey, connectionLookup, sourceNode, sourceHandle);
    addConnectionToLookup("target", connection, sourceKey, connectionLookup, targetNode, targetHandle);
    edgeLookup.set(edge.id, edge);
  }
}
function isParentSelected(node, nodeLookup) {
  if (!node.parentId) {
    return false;
  }
  const parentNode = nodeLookup.get(node.parentId);
  if (!parentNode) {
    return false;
  }
  if (parentNode.selected) {
    return true;
  }
  return isParentSelected(parentNode, nodeLookup);
}
function hasSelector(target, selector2, domNode) {
  let current = target;
  do {
    if (current?.matches?.(selector2))
      return true;
    if (current === domNode)
      return false;
    current = current?.parentElement;
  } while (current);
  return false;
}
function getDragItems(nodeLookup, nodesDraggable, mousePos, nodeId, onlyDragNode) {
  const dragItems = /* @__PURE__ */ new Map();
  for (const [id2, node] of nodeLookup) {
    const isDragged = onlyDragNode ? node.id === nodeId : node.selected || node.id === nodeId;
    if (isDragged && (onlyDragNode || !node.parentId || !isParentSelected(node, nodeLookup)) && (node.draggable || nodesDraggable && typeof node.draggable === "undefined")) {
      const internalNode = nodeLookup.get(id2);
      if (internalNode) {
        dragItems.set(id2, {
          id: id2,
          position: internalNode.position || { x: 0, y: 0 },
          distance: {
            x: mousePos.x - internalNode.internals.positionAbsolute.x,
            y: mousePos.y - internalNode.internals.positionAbsolute.y
          },
          extent: internalNode.extent,
          parentId: internalNode.parentId,
          origin: internalNode.origin,
          expandParent: internalNode.expandParent,
          internals: {
            positionAbsolute: internalNode.internals.positionAbsolute || { x: 0, y: 0 }
          },
          measured: {
            width: internalNode.measured.width ?? 0,
            height: internalNode.measured.height ?? 0
          }
        });
      }
    }
  }
  return dragItems;
}
function getEventHandlerParams({ nodeId, dragItems, nodeLookup, dragging = true }) {
  const nodesFromDragItems = [];
  for (const [id2, dragItem] of dragItems) {
    const node2 = nodeLookup.get(id2)?.internals.userNode;
    if (node2) {
      nodesFromDragItems.push({
        ...node2,
        position: dragItem.position,
        dragging
      });
    }
  }
  if (!nodeId) {
    return [nodesFromDragItems[0], nodesFromDragItems];
  }
  const node = nodeLookup.get(nodeId)?.internals.userNode;
  return [
    !node ? nodesFromDragItems[0] : {
      ...node,
      position: dragItems.get(nodeId)?.position || node.position,
      dragging
    },
    nodesFromDragItems
  ];
}
function calculateSnapOffset({ dragItems, snapGrid, x, y }) {
  const refDragItem = dragItems.values().next().value;
  if (!refDragItem) {
    return null;
  }
  const refPos = {
    x: x - refDragItem.distance.x,
    y: y - refDragItem.distance.y
  };
  const refPosSnapped = snapPosition(refPos, snapGrid);
  return {
    x: refPosSnapped.x - refPos.x,
    y: refPosSnapped.y - refPos.y
  };
}
function XYDrag({ onNodeMouseDown, getStoreItems, onDragStart, onDrag, onDragStop }) {
  let lastPos = { x: null, y: null };
  let autoPanId = 0;
  let dragItems = /* @__PURE__ */ new Map();
  let autoPanStarted = false;
  let mousePosition = { x: 0, y: 0 };
  let containerBounds = null;
  let dragStarted = false;
  let d3Selection = null;
  let abortDrag = false;
  let nodePositionsChanged = false;
  let dragEvent = null;
  function update({ noDragClassName, handleSelector, domNode, isSelectable, nodeId, nodeClickDistance = 0 }) {
    d3Selection = select(domNode);
    function updateNodes({ x, y }) {
      const { nodeLookup, nodeExtent, snapGrid, snapToGrid, nodeOrigin, onNodeDrag, onSelectionDrag, onError, updateNodePositions } = getStoreItems();
      lastPos = { x, y };
      let hasChange = false;
      const isMultiDrag = dragItems.size > 1;
      const nodesBox = isMultiDrag && nodeExtent ? rectToBox(getInternalNodesBounds(dragItems)) : null;
      const multiDragSnapOffset = isMultiDrag && snapToGrid ? calculateSnapOffset({
        dragItems,
        snapGrid,
        x,
        y
      }) : null;
      for (const [id2, dragItem] of dragItems) {
        if (!nodeLookup.has(id2)) {
          continue;
        }
        let nextPosition = { x: x - dragItem.distance.x, y: y - dragItem.distance.y };
        if (snapToGrid) {
          nextPosition = multiDragSnapOffset ? {
            x: Math.round(nextPosition.x + multiDragSnapOffset.x),
            y: Math.round(nextPosition.y + multiDragSnapOffset.y)
          } : snapPosition(nextPosition, snapGrid);
        }
        let adjustedNodeExtent = null;
        if (isMultiDrag && nodeExtent && !dragItem.extent && nodesBox) {
          const { positionAbsolute: positionAbsolute2 } = dragItem.internals;
          const x1 = positionAbsolute2.x - nodesBox.x + nodeExtent[0][0];
          const x2 = positionAbsolute2.x + dragItem.measured.width - nodesBox.x2 + nodeExtent[1][0];
          const y1 = positionAbsolute2.y - nodesBox.y + nodeExtent[0][1];
          const y2 = positionAbsolute2.y + dragItem.measured.height - nodesBox.y2 + nodeExtent[1][1];
          adjustedNodeExtent = [
            [x1, y1],
            [x2, y2]
          ];
        }
        const { position, positionAbsolute } = calculateNodePosition({
          nodeId: id2,
          nextPosition,
          nodeLookup,
          nodeExtent: adjustedNodeExtent ? adjustedNodeExtent : nodeExtent,
          nodeOrigin,
          onError
        });
        hasChange = hasChange || dragItem.position.x !== position.x || dragItem.position.y !== position.y;
        dragItem.position = position;
        dragItem.internals.positionAbsolute = positionAbsolute;
      }
      nodePositionsChanged = nodePositionsChanged || hasChange;
      if (!hasChange) {
        return;
      }
      updateNodePositions(dragItems, true);
      if (dragEvent && (onDrag || onNodeDrag || !nodeId && onSelectionDrag)) {
        const [currentNode, currentNodes] = getEventHandlerParams({
          nodeId,
          dragItems,
          nodeLookup
        });
        onDrag?.(dragEvent, dragItems, currentNode, currentNodes);
        onNodeDrag?.(dragEvent, currentNode, currentNodes);
        if (!nodeId) {
          onSelectionDrag?.(dragEvent, currentNodes);
        }
      }
    }
    async function autoPan() {
      if (!containerBounds) {
        return;
      }
      const { transform: transform2, panBy: panBy2, autoPanSpeed, autoPanOnNodeDrag } = getStoreItems();
      if (!autoPanOnNodeDrag) {
        autoPanStarted = false;
        cancelAnimationFrame(autoPanId);
        return;
      }
      const [xMovement, yMovement] = calcAutoPan(mousePosition, containerBounds, autoPanSpeed);
      if (xMovement !== 0 || yMovement !== 0) {
        lastPos.x = (lastPos.x ?? 0) - xMovement / transform2[2];
        lastPos.y = (lastPos.y ?? 0) - yMovement / transform2[2];
        if (await panBy2({ x: xMovement, y: yMovement })) {
          updateNodes(lastPos);
        }
      }
      autoPanId = requestAnimationFrame(autoPan);
    }
    function startDrag(event) {
      const { nodeLookup, multiSelectionActive, nodesDraggable, transform: transform2, snapGrid, snapToGrid, selectNodesOnDrag, onNodeDragStart, onSelectionDragStart, unselectNodesAndEdges } = getStoreItems();
      dragStarted = true;
      const isUnselectedNodeDrag = !!nodeId && !multiSelectionActive && !nodeLookup.get(nodeId)?.selected;
      if ((!selectNodesOnDrag || !isSelectable) && !multiSelectionActive && nodeId) {
        if (!nodeLookup.get(nodeId)?.selected) {
          unselectNodesAndEdges();
        }
      }
      if (isSelectable && selectNodesOnDrag && nodeId) {
        onNodeMouseDown?.(nodeId);
      }
      const pointerPos = getPointerPosition(event.sourceEvent, { transform: transform2, snapGrid, snapToGrid, containerBounds });
      lastPos = pointerPos;
      dragItems = getDragItems(nodeLookup, nodesDraggable, pointerPos, nodeId, isUnselectedNodeDrag);
      if (dragItems.size > 0 && (onDragStart || onNodeDragStart || !nodeId && onSelectionDragStart)) {
        const [currentNode, currentNodes] = getEventHandlerParams({
          nodeId,
          dragItems,
          nodeLookup
        });
        onDragStart?.(event.sourceEvent, dragItems, currentNode, currentNodes);
        onNodeDragStart?.(event.sourceEvent, currentNode, currentNodes);
        if (!nodeId) {
          onSelectionDragStart?.(event.sourceEvent, currentNodes);
        }
      }
    }
    const d3DragInstance = drag().clickDistance(nodeClickDistance).on("start", (event) => {
      const { domNode: domNode2, nodeDragThreshold, transform: transform2, snapGrid, snapToGrid } = getStoreItems();
      containerBounds = domNode2?.getBoundingClientRect() || null;
      abortDrag = false;
      nodePositionsChanged = false;
      dragEvent = event.sourceEvent;
      if (nodeDragThreshold === 0) {
        startDrag(event);
      }
      const pointerPos = getPointerPosition(event.sourceEvent, { transform: transform2, snapGrid, snapToGrid, containerBounds });
      lastPos = pointerPos;
      mousePosition = getEventPosition(event.sourceEvent, containerBounds);
    }).on("drag", (event) => {
      const { autoPanOnNodeDrag, transform: transform2, snapGrid, snapToGrid, nodeDragThreshold, nodeLookup } = getStoreItems();
      const pointerPos = getPointerPosition(event.sourceEvent, { transform: transform2, snapGrid, snapToGrid, containerBounds });
      dragEvent = event.sourceEvent;
      if (event.sourceEvent.type === "touchmove" && event.sourceEvent.touches.length > 1 || // if user deletes a node while dragging, we need to abort the drag to prevent errors
      nodeId && !nodeLookup.has(nodeId)) {
        abortDrag = true;
      }
      if (abortDrag) {
        return;
      }
      if (!autoPanStarted && autoPanOnNodeDrag && dragStarted) {
        autoPanStarted = true;
        autoPan();
      }
      if (!dragStarted) {
        const currentMousePosition = getEventPosition(event.sourceEvent, containerBounds);
        const x = currentMousePosition.x - mousePosition.x;
        const y = currentMousePosition.y - mousePosition.y;
        const distance2 = Math.sqrt(x * x + y * y);
        if (distance2 > nodeDragThreshold) {
          startDrag(event);
        }
      }
      if ((lastPos.x !== pointerPos.xSnapped || lastPos.y !== pointerPos.ySnapped) && dragItems && dragStarted) {
        mousePosition = getEventPosition(event.sourceEvent, containerBounds);
        updateNodes(pointerPos);
      }
    }).on("end", (event) => {
      if (!dragStarted || abortDrag) {
        if (abortDrag && dragItems.size > 0) {
          getStoreItems().updateNodePositions(dragItems, false);
        }
        return;
      }
      autoPanStarted = false;
      dragStarted = false;
      cancelAnimationFrame(autoPanId);
      if (dragItems.size > 0) {
        const { nodeLookup, updateNodePositions, onNodeDragStop, onSelectionDragStop } = getStoreItems();
        if (nodePositionsChanged) {
          updateNodePositions(dragItems, false);
          nodePositionsChanged = false;
        }
        if (onDragStop || onNodeDragStop || !nodeId && onSelectionDragStop) {
          const [currentNode, currentNodes] = getEventHandlerParams({
            nodeId,
            dragItems,
            nodeLookup,
            dragging: false
          });
          onDragStop?.(event.sourceEvent, dragItems, currentNode, currentNodes);
          onNodeDragStop?.(event.sourceEvent, currentNode, currentNodes);
          if (!nodeId) {
            onSelectionDragStop?.(event.sourceEvent, currentNodes);
          }
        }
      }
    }).filter((event) => {
      const target = event.target;
      const isDraggable = !event.button && (!noDragClassName || !hasSelector(target, `.${noDragClassName}`, domNode)) && (!handleSelector || hasSelector(target, handleSelector, domNode));
      return isDraggable;
    });
    d3Selection.call(d3DragInstance);
  }
  function destroy() {
    d3Selection?.on(".drag", null);
  }
  return {
    update,
    destroy
  };
}
function getNodesWithinDistance(position, nodeLookup, distance2) {
  const nodes = [];
  const rect = {
    x: position.x - distance2,
    y: position.y - distance2,
    width: distance2 * 2,
    height: distance2 * 2
  };
  for (const node of nodeLookup.values()) {
    if (getOverlappingArea(rect, nodeToRect(node)) > 0) {
      nodes.push(node);
    }
  }
  return nodes;
}
var ADDITIONAL_DISTANCE = 250;
function getClosestHandle(position, connectionRadius, nodeLookup, fromHandle) {
  let closestHandles = [];
  let minDistance = Infinity;
  const closeNodes = getNodesWithinDistance(position, nodeLookup, connectionRadius + ADDITIONAL_DISTANCE);
  for (const node of closeNodes) {
    const allHandles = [...node.internals.handleBounds?.source ?? [], ...node.internals.handleBounds?.target ?? []];
    for (const handle of allHandles) {
      if (fromHandle.nodeId === handle.nodeId && fromHandle.type === handle.type && fromHandle.id === handle.id) {
        continue;
      }
      const { x, y } = getHandlePosition(node, handle, handle.position, true);
      const distance2 = Math.sqrt(Math.pow(x - position.x, 2) + Math.pow(y - position.y, 2));
      if (distance2 > connectionRadius) {
        continue;
      }
      if (distance2 < minDistance) {
        closestHandles = [{ ...handle, x, y }];
        minDistance = distance2;
      } else if (distance2 === minDistance) {
        closestHandles.push({ ...handle, x, y });
      }
    }
  }
  if (!closestHandles.length) {
    return null;
  }
  if (closestHandles.length > 1) {
    const oppositeHandleType = fromHandle.type === "source" ? "target" : "source";
    return closestHandles.find((handle) => handle.type === oppositeHandleType) ?? closestHandles[0];
  }
  return closestHandles[0];
}
function getHandle(nodeId, handleType, handleId, nodeLookup, connectionMode, withAbsolutePosition = false) {
  const node = nodeLookup.get(nodeId);
  if (!node) {
    return null;
  }
  const handles = connectionMode === "strict" ? node.internals.handleBounds?.[handleType] : [...node.internals.handleBounds?.source ?? [], ...node.internals.handleBounds?.target ?? []];
  const handle = (handleId ? handles?.find((h) => h.id === handleId) : handles?.[0]) ?? null;
  return handle && withAbsolutePosition ? { ...handle, ...getHandlePosition(node, handle, handle.position, true) } : handle;
}
function getHandleType(edgeUpdaterType, handleDomNode) {
  if (edgeUpdaterType) {
    return edgeUpdaterType;
  } else if (handleDomNode?.classList.contains("target")) {
    return "target";
  } else if (handleDomNode?.classList.contains("source")) {
    return "source";
  }
  return null;
}
function isConnectionValid(isInsideConnectionRadius, isHandleValid) {
  let isValid = null;
  if (isHandleValid) {
    isValid = true;
  } else if (isInsideConnectionRadius && !isHandleValid) {
    isValid = false;
  }
  return isValid;
}
var alwaysValid = () => true;
function onPointerDown(event, { connectionMode, connectionRadius, handleId, nodeId, edgeUpdaterType, isTarget, domNode, nodeLookup, lib, autoPanOnConnect, flowId, panBy: panBy2, cancelConnection, onConnectStart, onConnect, onConnectEnd, isValidConnection = alwaysValid, onReconnectEnd, updateConnection, getTransform, getFromHandle, autoPanSpeed, dragThreshold = 1, handleDomNode }) {
  const doc = getHostForElement(event.target);
  let autoPanId = 0;
  let closestHandle;
  const { x, y } = getEventPosition(event);
  const handleType = getHandleType(edgeUpdaterType, handleDomNode);
  const containerBounds = domNode?.getBoundingClientRect();
  let connectionStarted = false;
  if (!containerBounds || !handleType) {
    return;
  }
  const fromHandleInternal = getHandle(nodeId, handleType, handleId, nodeLookup, connectionMode);
  if (!fromHandleInternal) {
    return;
  }
  let position = getEventPosition(event, containerBounds);
  let autoPanStarted = false;
  let connection = null;
  let isValid = false;
  let resultHandleDomNode = null;
  function autoPan() {
    if (!autoPanOnConnect || !containerBounds) {
      return;
    }
    const [x2, y2] = calcAutoPan(position, containerBounds, autoPanSpeed);
    panBy2({ x: x2, y: y2 });
    autoPanId = requestAnimationFrame(autoPan);
  }
  const fromHandle = {
    ...fromHandleInternal,
    nodeId,
    type: handleType,
    position: fromHandleInternal.position
  };
  const fromInternalNode = nodeLookup.get(nodeId);
  const from = getHandlePosition(fromInternalNode, fromHandle, Position.Left, true);
  let previousConnection = {
    inProgress: true,
    isValid: null,
    from,
    fromHandle,
    fromPosition: fromHandle.position,
    fromNode: fromInternalNode,
    to: position,
    toHandle: null,
    toPosition: oppositePosition[fromHandle.position],
    toNode: null,
    pointer: position
  };
  function startConnection() {
    connectionStarted = true;
    updateConnection(previousConnection);
    onConnectStart?.(event, { nodeId, handleId, handleType });
  }
  if (dragThreshold === 0) {
    startConnection();
  }
  function onPointerMove(event2) {
    if (!connectionStarted) {
      const { x: evtX, y: evtY } = getEventPosition(event2);
      const dx = evtX - x;
      const dy = evtY - y;
      const nextConnectionStarted = dx * dx + dy * dy > dragThreshold * dragThreshold;
      if (!nextConnectionStarted) {
        return;
      }
      startConnection();
    }
    if (!getFromHandle() || !fromHandle) {
      onPointerUp(event2);
      return;
    }
    const transform2 = getTransform();
    position = getEventPosition(event2, containerBounds);
    closestHandle = getClosestHandle(pointToRendererPoint(position, transform2, false, [1, 1]), connectionRadius, nodeLookup, fromHandle);
    if (!autoPanStarted) {
      autoPan();
      autoPanStarted = true;
    }
    const result = isValidHandle(event2, {
      handle: closestHandle,
      connectionMode,
      fromNodeId: nodeId,
      fromHandleId: handleId,
      fromType: isTarget ? "target" : "source",
      isValidConnection,
      doc,
      lib,
      flowId,
      nodeLookup
    });
    resultHandleDomNode = result.handleDomNode;
    connection = result.connection;
    isValid = isConnectionValid(!!closestHandle, result.isValid);
    const fromInternalNode2 = nodeLookup.get(nodeId);
    const from2 = fromInternalNode2 ? getHandlePosition(fromInternalNode2, fromHandle, Position.Left, true) : previousConnection.from;
    const newConnection = {
      ...previousConnection,
      from: from2,
      isValid,
      to: result.toHandle && isValid ? rendererPointToPoint({ x: result.toHandle.x, y: result.toHandle.y }, transform2) : position,
      toHandle: result.toHandle,
      toPosition: isValid && result.toHandle ? result.toHandle.position : oppositePosition[fromHandle.position],
      toNode: result.toHandle ? nodeLookup.get(result.toHandle.nodeId) : null,
      pointer: position
    };
    updateConnection(newConnection);
    previousConnection = newConnection;
  }
  function onPointerUp(event2) {
    if ("touches" in event2 && event2.touches.length > 0) {
      return;
    }
    if (connectionStarted) {
      if ((closestHandle || resultHandleDomNode) && connection && isValid) {
        onConnect?.(connection);
      }
      const { inProgress, ...connectionState } = previousConnection;
      const finalConnectionState = {
        ...connectionState,
        toPosition: previousConnection.toHandle ? previousConnection.toPosition : null
      };
      onConnectEnd?.(event2, finalConnectionState);
      if (edgeUpdaterType) {
        onReconnectEnd?.(event2, finalConnectionState);
      }
    }
    cancelConnection();
    cancelAnimationFrame(autoPanId);
    autoPanStarted = false;
    isValid = false;
    connection = null;
    resultHandleDomNode = null;
    doc.removeEventListener("mousemove", onPointerMove);
    doc.removeEventListener("mouseup", onPointerUp);
    doc.removeEventListener("touchmove", onPointerMove);
    doc.removeEventListener("touchend", onPointerUp);
  }
  doc.addEventListener("mousemove", onPointerMove);
  doc.addEventListener("mouseup", onPointerUp);
  doc.addEventListener("touchmove", onPointerMove);
  doc.addEventListener("touchend", onPointerUp);
}
function isValidHandle(event, { handle, connectionMode, fromNodeId, fromHandleId, fromType, doc, lib, flowId, isValidConnection = alwaysValid, nodeLookup }) {
  const isTarget = fromType === "target";
  const handleDomNode = handle ? doc.querySelector(`.${lib}-flow__handle[data-id="${flowId}-${handle?.nodeId}-${handle?.id}-${handle?.type}"]`) : null;
  const { x, y } = getEventPosition(event);
  const handleBelow = doc.elementFromPoint(x, y);
  const handleToCheck = handleBelow?.classList.contains(`${lib}-flow__handle`) ? handleBelow : handleDomNode;
  const result = {
    handleDomNode: handleToCheck,
    isValid: false,
    connection: null,
    toHandle: null
  };
  if (handleToCheck) {
    const handleType = getHandleType(void 0, handleToCheck);
    const handleNodeId = handleToCheck.getAttribute("data-nodeid");
    const handleId = handleToCheck.getAttribute("data-handleid");
    const connectable = handleToCheck.classList.contains("connectable");
    const connectableEnd = handleToCheck.classList.contains("connectableend");
    if (!handleNodeId || !handleType) {
      return result;
    }
    const connection = {
      source: isTarget ? handleNodeId : fromNodeId,
      sourceHandle: isTarget ? handleId : fromHandleId,
      target: isTarget ? fromNodeId : handleNodeId,
      targetHandle: isTarget ? fromHandleId : handleId
    };
    result.connection = connection;
    const isConnectable = connectable && connectableEnd;
    const isValid = isConnectable && (connectionMode === ConnectionMode.Strict ? isTarget && handleType === "source" || !isTarget && handleType === "target" : handleNodeId !== fromNodeId || handleId !== fromHandleId);
    result.isValid = isValid && isValidConnection(connection);
    result.toHandle = getHandle(handleNodeId, handleType, handleId, nodeLookup, connectionMode, true);
  }
  return result;
}
var XYHandle = {
  onPointerDown,
  isValid: isValidHandle
};
function XYMinimap({ domNode, panZoom, getTransform, getViewScale }) {
  const selection2 = select(domNode);
  function update({ translateExtent, width, height, zoomStep = 1, pannable = true, zoomable = true, inversePan = false }) {
    const zoomHandler = (event) => {
      if (event.sourceEvent.type !== "wheel" || !panZoom) {
        return;
      }
      const transform2 = getTransform();
      const factor = event.sourceEvent.ctrlKey && isMacOs() ? 10 : 1;
      const pinchDelta = -event.sourceEvent.deltaY * (event.sourceEvent.deltaMode === 1 ? 0.05 : event.sourceEvent.deltaMode ? 1 : 2e-3) * zoomStep;
      const nextZoom = transform2[2] * Math.pow(2, pinchDelta * factor);
      panZoom.scaleTo(nextZoom);
    };
    let panStart = [0, 0];
    const panStartHandler = (event) => {
      if (event.sourceEvent.type === "mousedown" || event.sourceEvent.type === "touchstart") {
        panStart = [
          event.sourceEvent.clientX ?? event.sourceEvent.touches[0].clientX,
          event.sourceEvent.clientY ?? event.sourceEvent.touches[0].clientY
        ];
      }
    };
    const panHandler = (event) => {
      const transform2 = getTransform();
      if (event.sourceEvent.type !== "mousemove" && event.sourceEvent.type !== "touchmove" || !panZoom) {
        return;
      }
      const panCurrent = [
        event.sourceEvent.clientX ?? event.sourceEvent.touches[0].clientX,
        event.sourceEvent.clientY ?? event.sourceEvent.touches[0].clientY
      ];
      const panDelta = [panCurrent[0] - panStart[0], panCurrent[1] - panStart[1]];
      panStart = panCurrent;
      const moveScale = getViewScale() * Math.max(transform2[2], Math.log(transform2[2])) * (inversePan ? -1 : 1);
      const position = {
        x: transform2[0] - panDelta[0] * moveScale,
        y: transform2[1] - panDelta[1] * moveScale
      };
      const extent = [
        [0, 0],
        [width, height]
      ];
      panZoom.setViewportConstrained({
        x: position.x,
        y: position.y,
        zoom: transform2[2]
      }, extent, translateExtent);
    };
    const zoomAndPanHandler = zoom2().on("start", panStartHandler).on("zoom", pannable ? panHandler : null).on("zoom.wheel", zoomable ? zoomHandler : null);
    selection2.call(zoomAndPanHandler, {});
  }
  function destroy() {
    selection2.on("zoom", null);
  }
  return {
    update,
    destroy,
    pointer
  };
}
var transformToViewport = (transform2) => ({
  x: transform2.x,
  y: transform2.y,
  zoom: transform2.k
});
var viewportToTransform = ({ x, y, zoom: zoom3 }) => identity2.translate(x, y).scale(zoom3);
var isWrappedWithClass = (event, className) => event.target.closest(`.${className}`);
var isRightClickPan = (panOnDrag, usedButton) => usedButton === 2 && Array.isArray(panOnDrag) && panOnDrag.includes(2);
var defaultEase = (t) => ((t *= 2) <= 1 ? t * t * t : (t -= 2) * t * t + 2) / 2;
var getD3Transition = (selection2, duration2 = 0, ease = defaultEase, onEnd = () => {
}) => {
  const hasDuration = typeof duration2 === "number" && duration2 > 0;
  if (!hasDuration) {
    onEnd();
  }
  return hasDuration ? selection2.transition().duration(duration2).ease(ease).on("end", onEnd) : selection2;
};
var wheelDelta = (event) => {
  const factor = event.ctrlKey && isMacOs() ? 10 : 1;
  return -event.deltaY * (event.deltaMode === 1 ? 0.05 : event.deltaMode ? 1 : 2e-3) * factor;
};
function createPanOnScrollHandler({ zoomPanValues, noWheelClassName, d3Selection, d3Zoom, panOnScrollMode, panOnScrollSpeed, zoomOnPinch, onPanZoomStart, onPanZoom, onPanZoomEnd }) {
  return (event) => {
    if (isWrappedWithClass(event, noWheelClassName)) {
      if (event.ctrlKey) {
        event.preventDefault();
      }
      return false;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    const currentZoom = d3Selection.property("__zoom").k || 1;
    if (event.ctrlKey && zoomOnPinch) {
      const point = pointer(event);
      const pinchDelta = wheelDelta(event);
      const zoom3 = currentZoom * Math.pow(2, pinchDelta);
      d3Zoom.scaleTo(d3Selection, zoom3, point, event);
      return;
    }
    const deltaNormalize = event.deltaMode === 1 ? 20 : 1;
    let deltaX = panOnScrollMode === PanOnScrollMode.Vertical ? 0 : event.deltaX * deltaNormalize;
    let deltaY = panOnScrollMode === PanOnScrollMode.Horizontal ? 0 : event.deltaY * deltaNormalize;
    if (!isMacOs() && event.shiftKey && panOnScrollMode !== PanOnScrollMode.Vertical) {
      deltaX = event.deltaY * deltaNormalize;
      deltaY = 0;
    }
    d3Zoom.translateBy(
      d3Selection,
      -(deltaX / currentZoom) * panOnScrollSpeed,
      -(deltaY / currentZoom) * panOnScrollSpeed,
      // @ts-ignore
      { internal: true }
    );
    const nextViewport = transformToViewport(d3Selection.property("__zoom"));
    clearTimeout(zoomPanValues.panScrollTimeout);
    if (!zoomPanValues.isPanScrolling) {
      zoomPanValues.isPanScrolling = true;
      onPanZoomStart?.(event, nextViewport);
    } else {
      onPanZoom?.(event, nextViewport);
    }
    zoomPanValues.panScrollTimeout = setTimeout(() => {
      onPanZoomEnd?.(event, nextViewport);
      zoomPanValues.isPanScrolling = false;
    }, 150);
  };
}
function createZoomOnScrollHandler({ noWheelClassName, preventScrolling, d3ZoomHandler }) {
  return function(event, d) {
    const isWheel = event.type === "wheel";
    const preventZoom = !preventScrolling && isWheel && !event.ctrlKey;
    const hasNoWheelClass = isWrappedWithClass(event, noWheelClassName);
    if (event.ctrlKey && isWheel && hasNoWheelClass) {
      event.preventDefault();
    }
    if (preventZoom || hasNoWheelClass) {
      return null;
    }
    event.preventDefault();
    d3ZoomHandler.call(this, event, d);
  };
}
function createPanZoomStartHandler({ zoomPanValues, onDraggingChange, onPanZoomStart }) {
  return (event) => {
    if (event.sourceEvent?.internal) {
      return;
    }
    const viewport = transformToViewport(event.transform);
    zoomPanValues.mouseButton = event.sourceEvent?.button || 0;
    zoomPanValues.isZoomingOrPanning = true;
    zoomPanValues.prevViewport = viewport;
    if (event.sourceEvent?.type === "mousedown") {
      onDraggingChange(true);
    }
    if (onPanZoomStart) {
      onPanZoomStart?.(event.sourceEvent, viewport);
    }
  };
}
function createPanZoomHandler({ zoomPanValues, panOnDrag, onPaneContextMenu, onTransformChange, onPanZoom }) {
  return (event) => {
    zoomPanValues.usedRightMouseButton = !!(onPaneContextMenu && isRightClickPan(panOnDrag, zoomPanValues.mouseButton ?? 0));
    if (!event.sourceEvent?.sync) {
      onTransformChange([event.transform.x, event.transform.y, event.transform.k]);
    }
    if (onPanZoom && !event.sourceEvent?.internal) {
      onPanZoom?.(event.sourceEvent, transformToViewport(event.transform));
    }
  };
}
function createPanZoomEndHandler({ zoomPanValues, panOnDrag, panOnScroll, onDraggingChange, onPanZoomEnd, onPaneContextMenu }) {
  return (event) => {
    if (event.sourceEvent?.internal) {
      return;
    }
    zoomPanValues.isZoomingOrPanning = false;
    if (onPaneContextMenu && isRightClickPan(panOnDrag, zoomPanValues.mouseButton ?? 0) && !zoomPanValues.usedRightMouseButton && event.sourceEvent) {
      onPaneContextMenu(event.sourceEvent);
    }
    zoomPanValues.usedRightMouseButton = false;
    onDraggingChange(false);
    if (onPanZoomEnd) {
      const viewport = transformToViewport(event.transform);
      zoomPanValues.prevViewport = viewport;
      clearTimeout(zoomPanValues.timerId);
      zoomPanValues.timerId = setTimeout(
        () => {
          onPanZoomEnd?.(event.sourceEvent, viewport);
        },
        // we need a setTimeout for panOnScroll to suppress multiple end events fired during scroll
        panOnScroll ? 150 : 0
      );
    }
  };
}
function createFilter({ panActivationKeyPressed, zoomActivationKeyPressed, zoomOnScroll, zoomOnPinch, panOnDrag, panOnScroll, zoomOnDoubleClick, userSelectionActive, noWheelClassName, noPanClassName, lib, connectionInProgress }) {
  return (event) => {
    const zoomScroll = zoomActivationKeyPressed || zoomOnScroll;
    const pinchZoom = zoomOnPinch && event.ctrlKey;
    const isWheelEvent = event.type === "wheel";
    if (event.button === 1 && event.type === "mousedown" && (isWrappedWithClass(event, `${lib}-flow__node`) || isWrappedWithClass(event, `${lib}-flow__edge`) || isWrappedWithClass(event, `${lib}-flow__selection`) || isWrappedWithClass(event, `${lib}-flow__nodesselection`))) {
      return true;
    }
    if (!panOnDrag && !zoomScroll && !panOnScroll && !zoomOnDoubleClick && !zoomOnPinch) {
      return false;
    }
    if (userSelectionActive) {
      return false;
    }
    if (connectionInProgress && !isWheelEvent) {
      return false;
    }
    if (isWrappedWithClass(event, noWheelClassName) && isWheelEvent) {
      return false;
    }
    if (isWrappedWithClass(event, noPanClassName) && (!isWheelEvent || panOnScroll && isWheelEvent && !zoomActivationKeyPressed)) {
      return false;
    }
    if (!zoomOnPinch && event.ctrlKey && isWheelEvent) {
      return false;
    }
    if (!zoomOnPinch && event.type === "touchstart" && event.touches?.length > 1) {
      event.preventDefault();
      return false;
    }
    if (!zoomScroll && !panOnScroll && !pinchZoom && isWheelEvent) {
      return false;
    }
    if (!panOnDrag && (event.type === "mousedown" || event.type === "touchstart")) {
      return false;
    }
    if (Array.isArray(panOnDrag) && !panOnDrag.includes(event.button) && event.type === "mousedown") {
      return false;
    }
    const buttonAllowed = Array.isArray(panOnDrag) && panOnDrag.includes(event.button) || !event.button || event.button <= 1;
    return (!event.ctrlKey || isWheelEvent || panActivationKeyPressed) && buttonAllowed;
  };
}
function XYPanZoom({ domNode, minZoom, maxZoom, translateExtent, viewport, onPanZoom, onPanZoomStart, onPanZoomEnd, onDraggingChange }) {
  const zoomPanValues = {
    isZoomingOrPanning: false,
    usedRightMouseButton: false,
    prevViewport: {},
    mouseButton: 0,
    timerId: void 0,
    panScrollTimeout: void 0,
    isPanScrolling: false
  };
  const bbox = domNode.getBoundingClientRect();
  let cachedExtent = [
    [0, 0],
    [bbox.width, bbox.height]
  ];
  const extentResizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver((entries) => {
    const entry = entries[0];
    if (entry?.contentRect) {
      cachedExtent = [
        [0, 0],
        [entry.contentRect.width, entry.contentRect.height]
      ];
    }
  }) : null;
  extentResizeObserver?.observe(domNode);
  const d3ZoomInstance = zoom2().extent(() => cachedExtent).scaleExtent([minZoom, maxZoom]).translateExtent(translateExtent);
  const d3Selection = select(domNode).call(d3ZoomInstance);
  setViewportConstrained({
    x: viewport.x,
    y: viewport.y,
    zoom: clamp(viewport.zoom, minZoom, maxZoom)
  }, [
    [0, 0],
    [bbox.width, bbox.height]
  ], translateExtent);
  const d3ZoomHandler = d3Selection.on("wheel.zoom");
  const d3DblClickZoomHandler = d3Selection.on("dblclick.zoom");
  d3ZoomInstance.wheelDelta(wheelDelta);
  async function setTransform(transform2, options) {
    if (d3Selection) {
      return new Promise((resolve) => {
        d3ZoomInstance?.interpolate(options?.interpolate === "linear" ? value : zoom).transform(getD3Transition(d3Selection, options?.duration, options?.ease, () => resolve(true)), transform2);
      });
    }
    return false;
  }
  function update({ noWheelClassName, noPanClassName, onPaneContextMenu, userSelectionActive, panOnScroll, panOnDrag, panOnScrollMode, panOnScrollSpeed, preventScrolling, zoomOnPinch, zoomOnScroll, zoomOnDoubleClick, panActivationKeyPressed = false, zoomActivationKeyPressed, lib, onTransformChange, connectionInProgress, paneClickDistance, selectionOnDrag }) {
    if (userSelectionActive && !zoomPanValues.isZoomingOrPanning) {
      d3ZoomInstance.on("zoom", null);
    }
    const isPanOnScroll = panOnScroll && !zoomActivationKeyPressed && !userSelectionActive;
    d3ZoomInstance.clickDistance(selectionOnDrag ? Infinity : !isNumeric(paneClickDistance) || paneClickDistance < 0 ? 0 : paneClickDistance);
    const wheelHandler = isPanOnScroll ? createPanOnScrollHandler({
      zoomPanValues,
      noWheelClassName,
      d3Selection,
      d3Zoom: d3ZoomInstance,
      panOnScrollMode,
      panOnScrollSpeed,
      zoomOnPinch,
      onPanZoomStart,
      onPanZoom,
      onPanZoomEnd
    }) : createZoomOnScrollHandler({
      noWheelClassName,
      preventScrolling,
      d3ZoomHandler
    });
    d3Selection.on("wheel.zoom", wheelHandler, { passive: false });
    const startHandler = createPanZoomStartHandler({
      zoomPanValues,
      onDraggingChange,
      onPanZoomStart
    });
    d3ZoomInstance.on("start", startHandler);
    const panZoomHandler = createPanZoomHandler({
      zoomPanValues,
      panOnDrag,
      onPaneContextMenu: !!onPaneContextMenu,
      onPanZoom,
      onTransformChange
    });
    d3ZoomInstance.on("zoom", panZoomHandler);
    const panZoomEndHandler = createPanZoomEndHandler({
      zoomPanValues,
      panOnDrag,
      panOnScroll,
      onPaneContextMenu,
      onPanZoomEnd,
      onDraggingChange
    });
    d3ZoomInstance.on("end", panZoomEndHandler);
    const filter2 = createFilter({
      panActivationKeyPressed,
      zoomActivationKeyPressed,
      panOnDrag,
      zoomOnScroll,
      panOnScroll,
      zoomOnDoubleClick,
      zoomOnPinch,
      userSelectionActive,
      noPanClassName,
      noWheelClassName,
      lib,
      connectionInProgress
    });
    d3ZoomInstance.filter(filter2);
    if (zoomOnDoubleClick) {
      d3Selection.on("dblclick.zoom", d3DblClickZoomHandler);
    } else {
      d3Selection.on("dblclick.zoom", null);
    }
  }
  function destroy() {
    d3ZoomInstance.on("zoom", null);
    extentResizeObserver?.disconnect();
  }
  async function setViewportConstrained(viewport2, extent, translateExtent2) {
    const nextTransform = viewportToTransform(viewport2);
    const contrainedTransform = d3ZoomInstance?.constrain()(nextTransform, extent, translateExtent2);
    if (contrainedTransform) {
      await setTransform(contrainedTransform);
    }
    return contrainedTransform;
  }
  async function setViewport(viewport2, options) {
    const nextTransform = viewportToTransform(viewport2);
    await setTransform(nextTransform, options);
    return nextTransform;
  }
  function syncViewport(viewport2) {
    if (d3Selection) {
      const nextTransform = viewportToTransform(viewport2);
      const currentTransform = d3Selection.property("__zoom");
      if (currentTransform.k !== viewport2.zoom || currentTransform.x !== viewport2.x || currentTransform.y !== viewport2.y) {
        d3ZoomInstance?.transform(d3Selection, nextTransform, null, { sync: true });
      }
    }
  }
  function getViewport() {
    const transform2 = d3Selection ? transform(d3Selection.node()) : { x: 0, y: 0, k: 1 };
    return { x: transform2.x, y: transform2.y, zoom: transform2.k };
  }
  async function scaleTo(zoom3, options) {
    if (d3Selection) {
      return new Promise((resolve) => {
        d3ZoomInstance?.interpolate(options?.interpolate === "linear" ? value : zoom).scaleTo(getD3Transition(d3Selection, options?.duration, options?.ease, () => resolve(true)), zoom3);
      });
    }
    return false;
  }
  async function scaleBy(factor, options) {
    if (d3Selection) {
      return new Promise((resolve) => {
        d3ZoomInstance?.interpolate(options?.interpolate === "linear" ? value : zoom).scaleBy(getD3Transition(d3Selection, options?.duration, options?.ease, () => resolve(true)), factor);
      });
    }
    return false;
  }
  function setScaleExtent(scaleExtent) {
    d3ZoomInstance?.scaleExtent(scaleExtent);
  }
  function setTranslateExtent(translateExtent2) {
    d3ZoomInstance?.translateExtent(translateExtent2);
  }
  function setClickDistance(distance2) {
    const validDistance = !isNumeric(distance2) || distance2 < 0 ? 0 : distance2;
    d3ZoomInstance?.clickDistance(validDistance);
  }
  return {
    update,
    destroy,
    setViewport,
    setViewportConstrained,
    getViewport,
    scaleTo,
    scaleBy,
    setScaleExtent,
    setTranslateExtent,
    syncViewport,
    setClickDistance
  };
}
var ResizeControlVariant;
(function(ResizeControlVariant2) {
  ResizeControlVariant2["Line"] = "line";
  ResizeControlVariant2["Handle"] = "handle";
})(ResizeControlVariant || (ResizeControlVariant = {}));
function getResizeDirection({ width, prevWidth, height, prevHeight, affectsX, affectsY }) {
  const deltaWidth = width - prevWidth;
  const deltaHeight = height - prevHeight;
  const direction = [deltaWidth > 0 ? 1 : deltaWidth < 0 ? -1 : 0, deltaHeight > 0 ? 1 : deltaHeight < 0 ? -1 : 0];
  if (deltaWidth && affectsX) {
    direction[0] = direction[0] * -1;
  }
  if (deltaHeight && affectsY) {
    direction[1] = direction[1] * -1;
  }
  return direction;
}
function getControlDirection(controlPosition) {
  const isHorizontal = controlPosition.includes("right") || controlPosition.includes("left");
  const isVertical = controlPosition.includes("bottom") || controlPosition.includes("top");
  const affectsX = controlPosition.includes("left");
  const affectsY = controlPosition.includes("top");
  return {
    isHorizontal,
    isVertical,
    affectsX,
    affectsY
  };
}
function getLowerExtentClamp(lowerExtent, lowerBound) {
  return Math.max(0, lowerBound - lowerExtent);
}
function getUpperExtentClamp(upperExtent, upperBound) {
  return Math.max(0, upperExtent - upperBound);
}
function getSizeClamp(size, minSize, maxSize) {
  return Math.max(0, minSize - size, size - maxSize);
}
function xor(a, b) {
  return a ? !b : b;
}
function getDimensionsAfterResize(startValues, controlDirection, pointerPosition, boundaries, keepAspectRatio, nodeOrigin, extent, childExtent) {
  let { affectsX, affectsY } = controlDirection;
  const { isHorizontal, isVertical } = controlDirection;
  const isDiagonal = isHorizontal && isVertical;
  const { xSnapped, ySnapped } = pointerPosition;
  const { minWidth, maxWidth, minHeight, maxHeight } = boundaries;
  const { x: startX, y: startY, width: startWidth, height: startHeight, aspectRatio } = startValues;
  let distX = Math.floor(isHorizontal ? xSnapped - startValues.pointerX : 0);
  let distY = Math.floor(isVertical ? ySnapped - startValues.pointerY : 0);
  const newWidth = startWidth + (affectsX ? -distX : distX);
  const newHeight = startHeight + (affectsY ? -distY : distY);
  const originOffsetX = -nodeOrigin[0] * startWidth;
  const originOffsetY = -nodeOrigin[1] * startHeight;
  let clampX = getSizeClamp(newWidth, minWidth, maxWidth);
  let clampY = getSizeClamp(newHeight, minHeight, maxHeight);
  if (extent) {
    let xExtentClamp = 0;
    let yExtentClamp = 0;
    if (affectsX && distX < 0) {
      xExtentClamp = getLowerExtentClamp(startX + distX + originOffsetX, extent[0][0]);
    } else if (!affectsX && distX > 0) {
      xExtentClamp = getUpperExtentClamp(startX + newWidth + originOffsetX, extent[1][0]);
    }
    if (affectsY && distY < 0) {
      yExtentClamp = getLowerExtentClamp(startY + distY + originOffsetY, extent[0][1]);
    } else if (!affectsY && distY > 0) {
      yExtentClamp = getUpperExtentClamp(startY + newHeight + originOffsetY, extent[1][1]);
    }
    clampX = Math.max(clampX, xExtentClamp);
    clampY = Math.max(clampY, yExtentClamp);
  }
  if (childExtent) {
    let xExtentClamp = 0;
    let yExtentClamp = 0;
    if (affectsX && distX > 0) {
      xExtentClamp = getUpperExtentClamp(startX + distX, childExtent[0][0]);
    } else if (!affectsX && distX < 0) {
      xExtentClamp = getLowerExtentClamp(startX + newWidth, childExtent[1][0]);
    }
    if (affectsY && distY > 0) {
      yExtentClamp = getUpperExtentClamp(startY + distY, childExtent[0][1]);
    } else if (!affectsY && distY < 0) {
      yExtentClamp = getLowerExtentClamp(startY + newHeight, childExtent[1][1]);
    }
    clampX = Math.max(clampX, xExtentClamp);
    clampY = Math.max(clampY, yExtentClamp);
  }
  if (keepAspectRatio) {
    if (isHorizontal) {
      const aspectHeightClamp = getSizeClamp(newWidth / aspectRatio, minHeight, maxHeight) * aspectRatio;
      clampX = Math.max(clampX, aspectHeightClamp);
      if (extent) {
        let aspectExtentClamp = 0;
        if (!affectsX && !affectsY || affectsX && !affectsY && isDiagonal) {
          aspectExtentClamp = getUpperExtentClamp(startY + originOffsetY + newWidth / aspectRatio, extent[1][1]) * aspectRatio;
        } else {
          aspectExtentClamp = getLowerExtentClamp(startY + originOffsetY + (affectsX ? distX : -distX) / aspectRatio, extent[0][1]) * aspectRatio;
        }
        clampX = Math.max(clampX, aspectExtentClamp);
      }
      if (childExtent) {
        let aspectExtentClamp = 0;
        if (!affectsX && !affectsY || affectsX && !affectsY && isDiagonal) {
          aspectExtentClamp = getLowerExtentClamp(startY + newWidth / aspectRatio, childExtent[1][1]) * aspectRatio;
        } else {
          aspectExtentClamp = getUpperExtentClamp(startY + (affectsX ? distX : -distX) / aspectRatio, childExtent[0][1]) * aspectRatio;
        }
        clampX = Math.max(clampX, aspectExtentClamp);
      }
    }
    if (isVertical) {
      const aspectWidthClamp = getSizeClamp(newHeight * aspectRatio, minWidth, maxWidth) / aspectRatio;
      clampY = Math.max(clampY, aspectWidthClamp);
      if (extent) {
        let aspectExtentClamp = 0;
        if (!affectsX && !affectsY || affectsY && !affectsX && isDiagonal) {
          aspectExtentClamp = getUpperExtentClamp(startX + newHeight * aspectRatio + originOffsetX, extent[1][0]) / aspectRatio;
        } else {
          aspectExtentClamp = getLowerExtentClamp(startX + (affectsY ? distY : -distY) * aspectRatio + originOffsetX, extent[0][0]) / aspectRatio;
        }
        clampY = Math.max(clampY, aspectExtentClamp);
      }
      if (childExtent) {
        let aspectExtentClamp = 0;
        if (!affectsX && !affectsY || affectsY && !affectsX && isDiagonal) {
          aspectExtentClamp = getLowerExtentClamp(startX + newHeight * aspectRatio, childExtent[1][0]) / aspectRatio;
        } else {
          aspectExtentClamp = getUpperExtentClamp(startX + (affectsY ? distY : -distY) * aspectRatio, childExtent[0][0]) / aspectRatio;
        }
        clampY = Math.max(clampY, aspectExtentClamp);
      }
    }
  }
  distY = distY + (distY < 0 ? clampY : -clampY);
  distX = distX + (distX < 0 ? clampX : -clampX);
  if (keepAspectRatio) {
    if (isDiagonal) {
      if (newWidth > newHeight * aspectRatio) {
        distY = (xor(affectsX, affectsY) ? -distX : distX) / aspectRatio;
      } else {
        distX = (xor(affectsX, affectsY) ? -distY : distY) * aspectRatio;
      }
    } else {
      if (isHorizontal) {
        distY = distX / aspectRatio;
        affectsY = affectsX;
      } else {
        distX = distY * aspectRatio;
        affectsX = affectsY;
      }
    }
  }
  const x = affectsX ? startX + distX : startX;
  const y = affectsY ? startY + distY : startY;
  return {
    width: startWidth + (affectsX ? -distX : distX),
    height: startHeight + (affectsY ? -distY : distY),
    x: nodeOrigin[0] * distX * (!affectsX ? 1 : -1) + x,
    y: nodeOrigin[1] * distY * (!affectsY ? 1 : -1) + y
  };
}
var initPrevValues = { width: 0, height: 0, x: 0, y: 0 };
var initStartValues = {
  ...initPrevValues,
  pointerX: 0,
  pointerY: 0,
  aspectRatio: 1
};
function nodeToChildExtent(child, parent, nodeOrigin) {
  const x = parent.position.x + child.position.x;
  const y = parent.position.y + child.position.y;
  const width = child.measured.width ?? 0;
  const height = child.measured.height ?? 0;
  const originOffsetX = nodeOrigin[0] * width;
  const originOffsetY = nodeOrigin[1] * height;
  return [
    [x - originOffsetX, y - originOffsetY],
    [x + width - originOffsetX, y + height - originOffsetY]
  ];
}
function XYResizer({ domNode, nodeId, getStoreItems, onChange, onEnd }) {
  const selection2 = select(domNode);
  let params = {
    controlDirection: getControlDirection("bottom-right"),
    boundaries: {
      minWidth: 0,
      minHeight: 0,
      maxWidth: Number.MAX_VALUE,
      maxHeight: Number.MAX_VALUE
    },
    resizeDirection: void 0,
    keepAspectRatio: false
  };
  function update({ controlPosition, boundaries, keepAspectRatio, resizeDirection, onResizeStart, onResize, onResizeEnd, shouldResize }) {
    let prevValues = { ...initPrevValues };
    let startValues = { ...initStartValues };
    params = {
      boundaries,
      resizeDirection,
      keepAspectRatio,
      controlDirection: getControlDirection(controlPosition)
    };
    let node = void 0;
    let containerBounds = null;
    let childNodes = [];
    let parentNode = void 0;
    let nodeExtent = void 0;
    let childExtent = void 0;
    const dragHandler = drag().on("start", (event) => {
      const { nodeLookup, transform: transform2, snapGrid, snapToGrid, nodeOrigin, paneDomNode } = getStoreItems();
      node = nodeLookup.get(nodeId);
      if (!node) {
        return;
      }
      containerBounds = paneDomNode?.getBoundingClientRect() ?? null;
      const { xSnapped, ySnapped } = getPointerPosition(event.sourceEvent, {
        transform: transform2,
        snapGrid,
        snapToGrid,
        containerBounds
      });
      prevValues = {
        width: node.measured.width ?? 0,
        height: node.measured.height ?? 0,
        x: node.position.x ?? 0,
        y: node.position.y ?? 0
      };
      startValues = {
        ...prevValues,
        pointerX: xSnapped,
        pointerY: ySnapped,
        aspectRatio: prevValues.width / prevValues.height
      };
      parentNode = void 0;
      nodeExtent = isCoordinateExtent(node.extent) ? node.extent : void 0;
      if (node.parentId && (node.extent === "parent" || node.expandParent)) {
        parentNode = nodeLookup.get(node.parentId);
      }
      if (parentNode && node.extent === "parent") {
        nodeExtent = [
          [0, 0],
          [parentNode.measured.width, parentNode.measured.height]
        ];
      }
      childNodes = [];
      childExtent = void 0;
      for (const [childId, child] of nodeLookup) {
        if (child.parentId === nodeId) {
          childNodes.push({
            id: childId,
            position: { ...child.position },
            extent: child.extent
          });
          if (child.extent === "parent" || child.expandParent) {
            const extent = nodeToChildExtent(child, node, child.origin ?? nodeOrigin);
            if (childExtent) {
              childExtent = [
                [Math.min(extent[0][0], childExtent[0][0]), Math.min(extent[0][1], childExtent[0][1])],
                [Math.max(extent[1][0], childExtent[1][0]), Math.max(extent[1][1], childExtent[1][1])]
              ];
            } else {
              childExtent = extent;
            }
          }
        }
      }
      onResizeStart?.(event, { ...prevValues });
    }).on("drag", (event) => {
      const { transform: transform2, snapGrid, snapToGrid, nodeOrigin: storeNodeOrigin } = getStoreItems();
      const pointerPosition = getPointerPosition(event.sourceEvent, {
        transform: transform2,
        snapGrid,
        snapToGrid,
        containerBounds
      });
      const childChanges = [];
      if (!node) {
        return;
      }
      const { x: prevX, y: prevY, width: prevWidth, height: prevHeight } = prevValues;
      const change = {};
      const nodeOrigin = node.origin ?? storeNodeOrigin;
      const { width, height, x, y } = getDimensionsAfterResize(startValues, params.controlDirection, pointerPosition, params.boundaries, params.keepAspectRatio, nodeOrigin, nodeExtent, childExtent);
      const isWidthChange = width !== prevWidth;
      const isHeightChange = height !== prevHeight;
      const isXPosChange = x !== prevX && isWidthChange;
      const isYPosChange = y !== prevY && isHeightChange;
      if (!isXPosChange && !isYPosChange && !isWidthChange && !isHeightChange) {
        return;
      }
      const lastValid = {
        prevValues: { ...prevValues },
        startX: startValues.x,
        startY: startValues.y,
        childNodes: childNodes.map((child) => ({
          ...child,
          position: { ...child.position }
        }))
      };
      if (isXPosChange || isYPosChange || nodeOrigin[0] === 1 || nodeOrigin[1] === 1) {
        change.x = isXPosChange ? x : prevValues.x;
        change.y = isYPosChange ? y : prevValues.y;
        prevValues.x = change.x;
        prevValues.y = change.y;
        if (childNodes.length > 0) {
          const xChange = x - prevX;
          const yChange = y - prevY;
          for (const childNode of childNodes) {
            childNode.position = {
              x: childNode.position.x - xChange + nodeOrigin[0] * (width - prevWidth),
              y: childNode.position.y - yChange + nodeOrigin[1] * (height - prevHeight)
            };
            childChanges.push(childNode);
          }
        }
      }
      if (isWidthChange || isHeightChange) {
        change.width = isWidthChange && (!params.resizeDirection || params.resizeDirection === "horizontal") ? width : prevValues.width;
        change.height = isHeightChange && (!params.resizeDirection || params.resizeDirection === "vertical") ? height : prevValues.height;
        prevValues.width = change.width;
        prevValues.height = change.height;
      }
      if (parentNode && node.expandParent) {
        const xLimit = nodeOrigin[0] * (change.width ?? 0);
        if (change.x && change.x < xLimit) {
          prevValues.x = xLimit;
          startValues.x = startValues.x - (change.x - xLimit);
        }
        const yLimit = nodeOrigin[1] * (change.height ?? 0);
        if (change.y && change.y < yLimit) {
          prevValues.y = yLimit;
          startValues.y = startValues.y - (change.y - yLimit);
        }
      }
      const direction = getResizeDirection({
        width: prevValues.width,
        prevWidth,
        height: prevValues.height,
        prevHeight,
        affectsX: params.controlDirection.affectsX,
        affectsY: params.controlDirection.affectsY
      });
      const nextValues = { ...prevValues, direction };
      const callResize = shouldResize?.(event, nextValues);
      if (callResize === false) {
        prevValues = lastValid.prevValues;
        startValues.x = lastValid.startX;
        startValues.y = lastValid.startY;
        childNodes.forEach((child, i) => {
          child.position = lastValid.childNodes[i].position;
        });
        return;
      }
      onResize?.(event, nextValues);
      onChange(change, childChanges);
    }).on("end", (event) => {
      onResizeEnd?.(event, { ...prevValues });
      onEnd?.({ ...prevValues });
    });
    selection2.call(dragHandler);
  }
  function destroy() {
    selection2.on(".drag", null);
  }
  return {
    update,
    destroy
  };
}

// node_modules/.pnpm/zustand@4.5.7_@types+react@19.3.3_react@19.3.1/node_modules/zustand/esm/traditional.mjs
var import_react = __toESM(require("react"), 1);
var import_with_selector = __toESM(require_with_selector(), 1);

// node_modules/.pnpm/zustand@4.5.7_@types+react@19.3.3_react@19.3.1/node_modules/zustand/esm/vanilla.mjs
var import_meta = {};
var createStoreImpl = (createState) => {
  let state;
  const listeners = /* @__PURE__ */ new Set();
  const setState = (partial, replace) => {
    const nextState = typeof partial === "function" ? partial(state) : partial;
    if (!Object.is(nextState, state)) {
      const previousState = state;
      state = (replace != null ? replace : typeof nextState !== "object" || nextState === null) ? nextState : Object.assign({}, state, nextState);
      listeners.forEach((listener) => listener(state, previousState));
    }
  };
  const getState = () => state;
  const getInitialState2 = () => initialState;
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const destroy = () => {
    if ((import_meta.env ? import_meta.env.MODE : void 0) !== "production") {
      console.warn(
        "[DEPRECATED] The `destroy` method will be unsupported in a future version. Instead use unsubscribe function returned by subscribe. Everything will be garbage-collected if store is garbage-collected."
      );
    }
    listeners.clear();
  };
  const api = { setState, getState, getInitialState: getInitialState2, subscribe, destroy };
  const initialState = state = createState(setState, getState, api);
  return api;
};
var createStore = (createState) => createState ? createStoreImpl(createState) : createStoreImpl;

// node_modules/.pnpm/zustand@4.5.7_@types+react@19.3.3_react@19.3.1/node_modules/zustand/esm/traditional.mjs
var { useDebugValue } = import_react.default;
var { useSyncExternalStoreWithSelector } = import_with_selector.default;
var identity3 = (arg) => arg;
function useStoreWithEqualityFn(api, selector2 = identity3, equalityFn) {
  const slice = useSyncExternalStoreWithSelector(
    api.subscribe,
    api.getState,
    api.getServerState || api.getInitialState,
    selector2,
    equalityFn
  );
  useDebugValue(slice);
  return slice;
}
var createWithEqualityFnImpl = (createState, defaultEqualityFn) => {
  const api = createStore(createState);
  const useBoundStoreWithEqualityFn = (selector2, equalityFn = defaultEqualityFn) => useStoreWithEqualityFn(api, selector2, equalityFn);
  Object.assign(useBoundStoreWithEqualityFn, api);
  return useBoundStoreWithEqualityFn;
};
var createWithEqualityFn = (createState, defaultEqualityFn) => createState ? createWithEqualityFnImpl(createState, defaultEqualityFn) : createWithEqualityFnImpl;

// node_modules/.pnpm/zustand@4.5.7_@types+react@19.3.3_react@19.3.1/node_modules/zustand/esm/shallow.mjs
function shallow$1(objA, objB) {
  if (Object.is(objA, objB)) {
    return true;
  }
  if (typeof objA !== "object" || objA === null || typeof objB !== "object" || objB === null) {
    return false;
  }
  if (objA instanceof Map && objB instanceof Map) {
    if (objA.size !== objB.size) return false;
    for (const [key, value2] of objA) {
      if (!Object.is(value2, objB.get(key))) {
        return false;
      }
    }
    return true;
  }
  if (objA instanceof Set && objB instanceof Set) {
    if (objA.size !== objB.size) return false;
    for (const value2 of objA) {
      if (!objB.has(value2)) {
        return false;
      }
    }
    return true;
  }
  const keysA = Object.keys(objA);
  if (keysA.length !== Object.keys(objB).length) {
    return false;
  }
  for (const keyA of keysA) {
    if (!Object.prototype.hasOwnProperty.call(objB, keyA) || !Object.is(objA[keyA], objB[keyA])) {
      return false;
    }
  }
  return true;
}

// node_modules/.pnpm/@xyflow+react@12.12.1_@type_f54d90f083e8447cdba196744058da7a/node_modules/@xyflow/react/dist/esm/index.js
var import_react_dom = require("react-dom");
var StoreContext = (0, import_react2.createContext)(null);
var Provider$1 = StoreContext.Provider;
var zustandErrorMessage = errorMessages["error001"]("react");
function useStore(selector2, equalityFn) {
  const store = (0, import_react2.useContext)(StoreContext);
  if (store === null) {
    throw new Error(zustandErrorMessage);
  }
  return useStoreWithEqualityFn(store, selector2, equalityFn);
}
function useStoreApi() {
  const store = (0, import_react2.useContext)(StoreContext);
  if (store === null) {
    throw new Error(zustandErrorMessage);
  }
  return (0, import_react2.useMemo)(() => ({
    getState: store.getState,
    setState: store.setState,
    subscribe: store.subscribe
  }), [store]);
}
var style = { display: "none" };
var ariaLiveStyle = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  border: 0,
  padding: 0,
  overflow: "hidden",
  clip: "rect(0px, 0px, 0px, 0px)",
  clipPath: "inset(100%)"
};
var ARIA_NODE_DESC_KEY = "react-flow__node-desc";
var ARIA_EDGE_DESC_KEY = "react-flow__edge-desc";
var ARIA_LIVE_MESSAGE = "react-flow__aria-live";
var ariaLiveSelector = (s) => s.ariaLiveMessage;
var ariaLabelConfigSelector = (s) => s.ariaLabelConfig;
function AriaLiveMessage({ rfId }) {
  const ariaLiveMessage = useStore(ariaLiveSelector);
  return (0, import_jsx_runtime.jsx)("div", { id: `${ARIA_LIVE_MESSAGE}-${rfId}`, "aria-live": "assertive", "aria-atomic": "true", style: ariaLiveStyle, children: ariaLiveMessage });
}
function A11yDescriptions({ rfId, disableKeyboardA11y }) {
  const ariaLabelConfig = useStore(ariaLabelConfigSelector);
  return (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [(0, import_jsx_runtime.jsx)("div", { id: `${ARIA_NODE_DESC_KEY}-${rfId}`, style, children: disableKeyboardA11y ? ariaLabelConfig["node.a11yDescription.default"] : ariaLabelConfig["node.a11yDescription.keyboardDisabled"] }), (0, import_jsx_runtime.jsx)("div", { id: `${ARIA_EDGE_DESC_KEY}-${rfId}`, style, children: ariaLabelConfig["edge.a11yDescription.default"] }), !disableKeyboardA11y && (0, import_jsx_runtime.jsx)(AriaLiveMessage, { rfId })] });
}
var Panel = (0, import_react2.forwardRef)(({ position = "top-left", children: children2, className, style: style2, ...rest }, ref) => {
  const positionClasses = `${position}`.split("-");
  return (0, import_jsx_runtime.jsx)("div", { className: cc(["react-flow__panel", className, ...positionClasses]), style: style2, ref, ...rest, children: children2 });
});
Panel.displayName = "Panel";
var link = `https://reactflow.dev${false ? "?utm_source=attribution" : "/attribution"}`;
function Attribution({ proOptions, position = "bottom-right" }) {
  (0, import_react2.useEffect)(() => {
    if (false) {
      return;
    }
    handleAttributionWarning("react");
  }, []);
  if (proOptions?.hideAttribution) {
    return null;
  }
  return (0, import_jsx_runtime.jsx)(Panel, { position, className: "react-flow__attribution", "data-message": `Please only hide this attribution when you are subscribed to React Flow Pro: ${link}`, children: (0, import_jsx_runtime.jsx)("a", { href: link, target: "_blank", rel: "noopener noreferrer", "aria-label": "React Flow attribution", children: "React Flow" }) });
}
var selector$l = (s) => {
  const selectedNodes = [];
  const selectedEdges = [];
  for (const [, node] of s.nodeLookup) {
    if (node.selected) {
      selectedNodes.push(node.internals.userNode);
    }
  }
  for (const [, edge] of s.edgeLookup) {
    if (edge.selected) {
      selectedEdges.push(edge);
    }
  }
  return { selectedNodes, selectedEdges };
};
var selectId = (obj) => obj.id;
function areEqual$1(a, b) {
  return shallow$1(a.selectedNodes.map(selectId), b.selectedNodes.map(selectId)) && shallow$1(a.selectedEdges.map(selectId), b.selectedEdges.map(selectId));
}
function SelectionListenerInner({ onSelectionChange }) {
  const store = useStoreApi();
  const { selectedNodes, selectedEdges } = useStore(selector$l, areEqual$1);
  (0, import_react2.useEffect)(() => {
    const params = { nodes: selectedNodes, edges: selectedEdges };
    onSelectionChange?.(params);
    store.getState().onSelectionChangeHandlers.forEach((fn) => fn(params));
  }, [selectedNodes, selectedEdges, onSelectionChange]);
  return null;
}
var changeSelector = (s) => !!s.onSelectionChangeHandlers;
function SelectionListener({ onSelectionChange }) {
  const storeHasSelectionChangeHandlers = useStore(changeSelector);
  if (onSelectionChange || storeHasSelectionChangeHandlers) {
    return (0, import_jsx_runtime.jsx)(SelectionListenerInner, { onSelectionChange });
  }
  return null;
}
var defaultNodeOrigin = [0, 0];
var defaultViewport = { x: 0, y: 0, zoom: 1 };
var reactFlowFieldsToTrack = [
  "nodes",
  "edges",
  "defaultNodes",
  "defaultEdges",
  "onConnect",
  "onConnectStart",
  "onConnectEnd",
  "onClickConnectStart",
  "onClickConnectEnd",
  "nodesDraggable",
  "autoPanOnNodeFocus",
  "nodesConnectable",
  "nodesFocusable",
  "edgesFocusable",
  "edgesReconnectable",
  "elevateNodesOnSelect",
  "elevateEdgesOnSelect",
  "minZoom",
  "maxZoom",
  "nodeExtent",
  "onNodesChange",
  "onEdgesChange",
  "elementsSelectable",
  "connectionMode",
  "snapGrid",
  "snapToGrid",
  "translateExtent",
  "connectOnClick",
  "defaultEdgeOptions",
  "fitView",
  "fitViewOptions",
  "onNodesDelete",
  "onEdgesDelete",
  "onDelete",
  "onNodeDrag",
  "onNodeDragStart",
  "onNodeDragStop",
  "onSelectionDrag",
  "onSelectionDragStart",
  "onSelectionDragStop",
  "onMoveStart",
  "onMove",
  "onMoveEnd",
  "noPanClassName",
  "nodeOrigin",
  "autoPanOnConnect",
  "autoPanOnNodeDrag",
  "onError",
  "connectionRadius",
  "isValidConnection",
  "selectNodesOnDrag",
  "nodeDragThreshold",
  "connectionDragThreshold",
  "onBeforeDelete",
  "debug",
  "autoPanSpeed",
  "ariaLabelConfig",
  "zIndexMode"
];
var fieldsToTrack = [...reactFlowFieldsToTrack, "rfId"];
var selector$k = (s) => ({
  setNodes: s.setNodes,
  setEdges: s.setEdges,
  setMinZoom: s.setMinZoom,
  setMaxZoom: s.setMaxZoom,
  setTranslateExtent: s.setTranslateExtent,
  setNodeExtent: s.setNodeExtent,
  reset: s.reset,
  setDefaultNodesAndEdges: s.setDefaultNodesAndEdges
});
var initPrevValues2 = {
  /*
   * these are values that are also passed directly to other components
   * than the StoreUpdater. We can reduce the number of setStore calls
   * by setting the same values here as prev fields.
   */
  translateExtent: infiniteExtent,
  nodeOrigin: defaultNodeOrigin,
  minZoom: 0.5,
  maxZoom: 2,
  elementsSelectable: true,
  noPanClassName: "nopan",
  rfId: "1"
};
function StoreUpdater(props) {
  const { setNodes, setEdges, setMinZoom, setMaxZoom, setTranslateExtent, setNodeExtent, reset, setDefaultNodesAndEdges } = useStore(selector$k, shallow$1);
  const store = useStoreApi();
  (0, import_react2.useEffect)(() => {
    setDefaultNodesAndEdges(props.defaultNodes, props.defaultEdges);
    return () => {
      previousFields.current = initPrevValues2;
      reset();
    };
  }, []);
  const previousFields = (0, import_react2.useRef)(initPrevValues2);
  (0, import_react2.useEffect)(
    () => {
      for (const fieldName of fieldsToTrack) {
        const fieldValue = props[fieldName];
        const previousFieldValue = previousFields.current[fieldName];
        if (fieldValue === previousFieldValue)
          continue;
        if (typeof props[fieldName] === "undefined")
          continue;
        if (fieldName === "nodes")
          setNodes(fieldValue);
        else if (fieldName === "edges")
          setEdges(fieldValue);
        else if (fieldName === "minZoom")
          setMinZoom(fieldValue);
        else if (fieldName === "maxZoom")
          setMaxZoom(fieldValue);
        else if (fieldName === "translateExtent")
          setTranslateExtent(fieldValue);
        else if (fieldName === "nodeExtent")
          setNodeExtent(fieldValue);
        else if (fieldName === "ariaLabelConfig")
          store.setState({ ariaLabelConfig: mergeAriaLabelConfig(fieldValue) });
        else if (fieldName === "fitView")
          store.setState({ fitViewQueued: fieldValue });
        else if (fieldName === "fitViewOptions")
          store.setState({ fitViewOptions: fieldValue });
        else
          store.setState({ [fieldName]: fieldValue });
      }
      previousFields.current = props;
    },
    // Only re-run the effect if one of the fields we track changes
    fieldsToTrack.map((fieldName) => props[fieldName])
  );
  return null;
}
function getMediaQuery() {
  if (typeof window === "undefined" || !window.matchMedia) {
    return null;
  }
  return window.matchMedia("(prefers-color-scheme: dark)");
}
function useColorModeClass(colorMode) {
  const [colorModeClass, setColorModeClass] = (0, import_react2.useState)(colorMode === "system" ? null : colorMode);
  (0, import_react2.useEffect)(() => {
    if (colorMode !== "system") {
      setColorModeClass(colorMode);
      return;
    }
    const mediaQuery = getMediaQuery();
    const updateColorModeClass = () => setColorModeClass(mediaQuery?.matches ? "dark" : "light");
    updateColorModeClass();
    mediaQuery?.addEventListener("change", updateColorModeClass);
    return () => {
      mediaQuery?.removeEventListener("change", updateColorModeClass);
    };
  }, [colorMode]);
  return colorModeClass !== null ? colorModeClass : getMediaQuery()?.matches ? "dark" : "light";
}
var defaultDoc = typeof document !== "undefined" ? document : null;
function useKeyPress(keyCode = null, options = { target: defaultDoc, actInsideInputWithModifier: true }) {
  const [keyPressed, setKeyPressed] = (0, import_react2.useState)(false);
  const modifierPressed = (0, import_react2.useRef)(false);
  const pressedKeys = (0, import_react2.useRef)(/* @__PURE__ */ new Set([]));
  const [keyCodes, keysToWatch] = (0, import_react2.useMemo)(() => {
    if (keyCode !== null) {
      const keyCodeArr = Array.isArray(keyCode) ? keyCode : [keyCode];
      const keys = keyCodeArr.filter((kc) => typeof kc === "string").map((kc) => kc.replace(/\+/g, "\n").replace("\n\n", "\n+").split("\n"));
      const keysFlat = keys.reduce((res, item) => res.concat(...item), []);
      return [keys, keysFlat];
    }
    return [[], []];
  }, [keyCode]);
  (0, import_react2.useEffect)(() => {
    const target = options?.target ?? defaultDoc;
    const actInsideInputWithModifier = options?.actInsideInputWithModifier ?? true;
    if (keyCode !== null) {
      const downHandler = (event) => {
        modifierPressed.current = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
        const preventAction = (!modifierPressed.current || modifierPressed.current && !actInsideInputWithModifier) && isInputDOMNode(event);
        if (preventAction) {
          return false;
        }
        const keyOrCode = useKeyOrCode(event.code, keysToWatch);
        pressedKeys.current.add(event[keyOrCode]);
        if (isMatchingKey(keyCodes, pressedKeys.current, false)) {
          const target2 = event.composedPath?.()?.[0] || event.target;
          const isInteractiveElement = target2?.nodeName === "BUTTON" || target2?.nodeName === "A";
          if (options.preventDefault !== false && (modifierPressed.current || !isInteractiveElement)) {
            event.preventDefault();
          }
          setKeyPressed(true);
        }
      };
      const upHandler = (event) => {
        const keyOrCode = useKeyOrCode(event.code, keysToWatch);
        if (isMatchingKey(keyCodes, pressedKeys.current, true)) {
          setKeyPressed(false);
          pressedKeys.current.clear();
        } else {
          pressedKeys.current.delete(event[keyOrCode]);
        }
        if (event.key === "Meta") {
          pressedKeys.current.clear();
        }
        modifierPressed.current = false;
      };
      const resetHandler = () => {
        pressedKeys.current.clear();
        setKeyPressed(false);
      };
      target?.addEventListener("keydown", downHandler);
      target?.addEventListener("keyup", upHandler);
      window.addEventListener("blur", resetHandler);
      window.addEventListener("contextmenu", resetHandler);
      return () => {
        target?.removeEventListener("keydown", downHandler);
        target?.removeEventListener("keyup", upHandler);
        window.removeEventListener("blur", resetHandler);
        window.removeEventListener("contextmenu", resetHandler);
      };
    }
  }, [keyCode, setKeyPressed]);
  return keyPressed;
}
function isMatchingKey(keyCodes, pressedKeys, isUp) {
  return keyCodes.filter((keys) => isUp || keys.length === pressedKeys.size).some((keys) => keys.every((k) => pressedKeys.has(k)));
}
function useKeyOrCode(eventCode, keysToWatch) {
  return keysToWatch.includes(eventCode) ? "code" : "key";
}
var useViewportHelper = () => {
  const store = useStoreApi();
  return (0, import_react2.useMemo)(() => {
    return {
      zoomIn: async (options) => {
        const { panZoom } = store.getState();
        return panZoom ? panZoom.scaleBy(1.2, options) : false;
      },
      zoomOut: async (options) => {
        const { panZoom } = store.getState();
        return panZoom ? panZoom.scaleBy(1 / 1.2, options) : false;
      },
      zoomTo: async (zoomLevel, options) => {
        const { panZoom } = store.getState();
        return panZoom ? panZoom.scaleTo(zoomLevel, options) : false;
      },
      getZoom: () => store.getState().transform[2],
      setViewport: async (viewport, options) => {
        const { transform: [tX, tY, tZoom], panZoom } = store.getState();
        if (!panZoom) {
          return false;
        }
        await panZoom.setViewport({
          x: viewport.x ?? tX,
          y: viewport.y ?? tY,
          zoom: viewport.zoom ?? tZoom
        }, options);
        return true;
      },
      getViewport: () => {
        const [x, y, zoom3] = store.getState().transform;
        return { x, y, zoom: zoom3 };
      },
      setCenter: async (x, y, options) => {
        return store.getState().setCenter(x, y, options);
      },
      fitBounds: async (bounds, options) => {
        const { width, height, minZoom, maxZoom, panZoom } = store.getState();
        const viewport = getViewportForBounds(bounds, width, height, minZoom, maxZoom, options?.padding ?? 0.1);
        if (!panZoom) {
          return false;
        }
        await panZoom.setViewport(viewport, {
          duration: options?.duration,
          ease: options?.ease,
          interpolate: options?.interpolate
        });
        return true;
      },
      screenToFlowPosition: (clientPosition, options = {}) => {
        const { transform: transform2, snapGrid, snapToGrid, domNode } = store.getState();
        if (!domNode) {
          return clientPosition;
        }
        const { x: domX, y: domY } = domNode.getBoundingClientRect();
        const correctedPosition = {
          x: clientPosition.x - domX,
          y: clientPosition.y - domY
        };
        const _snapGrid = options.snapGrid ?? snapGrid;
        const _snapToGrid = options.snapToGrid ?? snapToGrid;
        return pointToRendererPoint(correctedPosition, transform2, _snapToGrid, _snapGrid);
      },
      flowToScreenPosition: (flowPosition) => {
        const { transform: transform2, domNode } = store.getState();
        if (!domNode) {
          return flowPosition;
        }
        const { x: domX, y: domY } = domNode.getBoundingClientRect();
        const rendererPosition = rendererPointToPoint(flowPosition, transform2);
        return {
          x: rendererPosition.x + domX,
          y: rendererPosition.y + domY
        };
      }
    };
  }, []);
};
function applyChanges(changes, elements) {
  const updatedElements = [];
  const changesMap = /* @__PURE__ */ new Map();
  const addItemChanges = [];
  for (const change of changes) {
    if (change.type === "add") {
      addItemChanges.push(change);
      continue;
    } else if (change.type === "remove" || change.type === "replace") {
      changesMap.set(change.id, [change]);
    } else {
      const elementChanges = changesMap.get(change.id);
      if (elementChanges) {
        elementChanges.push(change);
      } else {
        changesMap.set(change.id, [change]);
      }
    }
  }
  for (const element of elements) {
    const changes2 = changesMap.get(element.id);
    if (!changes2) {
      updatedElements.push(element);
      continue;
    }
    if (changes2[0].type === "remove") {
      continue;
    }
    if (changes2[0].type === "replace") {
      updatedElements.push({ ...changes2[0].item });
      continue;
    }
    const updatedElement = { ...element };
    for (const change of changes2) {
      applyChange(change, updatedElement);
    }
    updatedElements.push(updatedElement);
  }
  if (addItemChanges.length) {
    addItemChanges.forEach((change) => {
      if (change.index !== void 0) {
        updatedElements.splice(change.index, 0, { ...change.item });
      } else {
        updatedElements.push({ ...change.item });
      }
    });
  }
  return updatedElements;
}
function applyChange(change, element) {
  switch (change.type) {
    case "select": {
      element.selected = change.selected;
      break;
    }
    case "position": {
      if (typeof change.position !== "undefined") {
        element.position = change.position;
      }
      if (typeof change.dragging !== "undefined") {
        element.dragging = change.dragging;
      }
      break;
    }
    case "dimensions": {
      if (typeof change.dimensions !== "undefined") {
        element.measured = {
          ...change.dimensions
        };
        if (change.setAttributes) {
          if (change.setAttributes === true || change.setAttributes === "width") {
            element.width = change.dimensions.width;
          }
          if (change.setAttributes === true || change.setAttributes === "height") {
            element.height = change.dimensions.height;
          }
        }
      }
      if (typeof change.resizing === "boolean") {
        element.resizing = change.resizing;
      }
      break;
    }
  }
}
function applyNodeChanges(changes, nodes) {
  return applyChanges(changes, nodes);
}
function applyEdgeChanges(changes, edges) {
  return applyChanges(changes, edges);
}
function createSelectionChange(id2, selected2) {
  return {
    id: id2,
    type: "select",
    selected: selected2
  };
}
function getSelectionChanges(items, selectedIds = /* @__PURE__ */ new Set()) {
  const changes = [];
  for (const [id2, item] of items) {
    const willBeSelected = selectedIds.has(id2);
    if (!(item.selected === void 0 && !willBeSelected) && item.selected !== willBeSelected) {
      changes.push(createSelectionChange(item.id, willBeSelected));
    }
  }
  return changes;
}
function getElementsDiffChanges({ items = [], lookup }) {
  const changes = [];
  const itemsLookup = new Map(items.map((item) => [item.id, item]));
  for (const [index2, item] of items.entries()) {
    const lookupItem = lookup.get(item.id);
    const storeItem = lookupItem?.internals?.userNode ?? lookupItem;
    if (storeItem !== void 0 && storeItem !== item) {
      changes.push({ id: item.id, item, type: "replace" });
    }
    if (storeItem === void 0) {
      changes.push({ item, type: "add", index: index2 });
    }
  }
  for (const [id2] of lookup) {
    const nextNode = itemsLookup.get(id2);
    if (nextNode === void 0) {
      changes.push({ id: id2, type: "remove" });
    }
  }
  return changes;
}
function elementToRemoveChange(item) {
  return {
    id: item.id,
    type: "remove"
  };
}
var defaultOnError = createDevWarn("React Flow", "https://reactflow.dev/");
function addEdge2(edgeParams, edges, options = {}) {
  return addEdge(edgeParams, edges, {
    ...options,
    onError: options.onError ?? defaultOnError
  });
}
var isNode = (element) => isNodeBase(element);
var isEdge = (element) => isEdgeBase(element);
function fixedForwardRef(render) {
  return (0, import_react2.forwardRef)(render);
}
var useIsomorphicLayoutEffect = typeof window !== "undefined" ? import_react2.useLayoutEffect : import_react2.useEffect;
function useQueue(runQueue) {
  const [serial, setSerial] = (0, import_react2.useState)(BigInt(0));
  const [queue] = (0, import_react2.useState)(() => createQueue(() => setSerial((n) => n + BigInt(1))));
  useIsomorphicLayoutEffect(() => {
    const queueItems = queue.get();
    if (queueItems.length) {
      runQueue(queueItems);
      queue.reset();
    }
  }, [serial]);
  return queue;
}
function createQueue(cb) {
  let queue = [];
  return {
    get: () => queue,
    reset: () => {
      queue = [];
    },
    push: (item) => {
      queue.push(item);
      cb();
    }
  };
}
var BatchContext = (0, import_react2.createContext)(null);
function BatchProvider({ children: children2 }) {
  const store = useStoreApi();
  const nodeQueueHandler = (0, import_react2.useCallback)((queueItems) => {
    const { nodes = [], setNodes, hasDefaultNodes, onNodesChange, nodeLookup, fitViewQueued, onNodesChangeMiddlewareMap } = store.getState();
    let next = nodes;
    for (const payload of queueItems) {
      next = typeof payload === "function" ? payload(next) : payload;
    }
    let changes = getElementsDiffChanges({
      items: next,
      lookup: nodeLookup
    });
    for (const middleware of onNodesChangeMiddlewareMap.values()) {
      changes = middleware(changes);
    }
    if (hasDefaultNodes) {
      setNodes(next);
    }
    if (changes.length > 0) {
      onNodesChange?.(changes);
    } else if (fitViewQueued) {
      window.requestAnimationFrame(() => {
        const { fitViewQueued: fitViewQueued2, nodes: nodes2, setNodes: setNodes2 } = store.getState();
        if (fitViewQueued2) {
          setNodes2(nodes2);
        }
      });
    }
  }, []);
  const nodeQueue = useQueue(nodeQueueHandler);
  const edgeQueueHandler = (0, import_react2.useCallback)((queueItems) => {
    const { edges = [], setEdges, hasDefaultEdges, onEdgesChange, edgeLookup } = store.getState();
    let next = edges;
    for (const payload of queueItems) {
      next = typeof payload === "function" ? payload(next) : payload;
    }
    if (hasDefaultEdges) {
      setEdges(next);
    } else if (onEdgesChange) {
      onEdgesChange(getElementsDiffChanges({
        items: next,
        lookup: edgeLookup
      }));
    }
  }, []);
  const edgeQueue = useQueue(edgeQueueHandler);
  const value2 = (0, import_react2.useMemo)(() => ({ nodeQueue, edgeQueue }), []);
  return (0, import_jsx_runtime.jsx)(BatchContext.Provider, { value: value2, children: children2 });
}
function useBatchContext() {
  const batchContext = (0, import_react2.useContext)(BatchContext);
  if (!batchContext) {
    throw new Error("useBatchContext must be used within a BatchProvider");
  }
  return batchContext;
}
var selector$j = (s) => !!s.panZoom;
function useReactFlow() {
  const viewportHelper = useViewportHelper();
  const store = useStoreApi();
  const batchContext = useBatchContext();
  const viewportInitialized = useStore(selector$j);
  const generalHelper = (0, import_react2.useMemo)(() => {
    const getInternalNode = (id2) => store.getState().nodeLookup.get(id2);
    const setNodes = (payload) => {
      batchContext.nodeQueue.push(payload);
    };
    const setEdges = (payload) => {
      batchContext.edgeQueue.push(payload);
    };
    const getNodeRect = (node) => {
      const { nodeLookup, nodeOrigin } = store.getState();
      const nodeToUse = isNode(node) ? node : nodeLookup.get(node.id);
      const position = nodeToUse.parentId ? evaluateAbsolutePosition(nodeToUse.position, nodeToUse.measured, nodeToUse.parentId, nodeLookup, nodeOrigin) : nodeToUse.position;
      const nodeWithPosition = {
        ...nodeToUse,
        position,
        width: nodeToUse.measured?.width ?? nodeToUse.width,
        height: nodeToUse.measured?.height ?? nodeToUse.height
      };
      return nodeToRect(nodeWithPosition, nodeToUse.parentId ? void 0 : nodeOrigin);
    };
    const updateNode = (id2, nodeUpdate, options = { replace: false }) => {
      setNodes((prevNodes) => prevNodes.map((node) => {
        if (node.id === id2) {
          const nextNode = typeof nodeUpdate === "function" ? nodeUpdate(node) : nodeUpdate;
          return options.replace && isNode(nextNode) ? nextNode : { ...node, ...nextNode };
        }
        return node;
      }));
    };
    const updateEdge = (id2, edgeUpdate, options = { replace: false }) => {
      setEdges((prevEdges) => prevEdges.map((edge) => {
        if (edge.id === id2) {
          const nextEdge = typeof edgeUpdate === "function" ? edgeUpdate(edge) : edgeUpdate;
          return options.replace && isEdge(nextEdge) ? nextEdge : { ...edge, ...nextEdge };
        }
        return edge;
      }));
    };
    return {
      getNodes: () => store.getState().nodes.map((n) => ({ ...n })),
      getNode: (id2) => getInternalNode(id2)?.internals.userNode,
      getInternalNode,
      getEdges: () => {
        const { edges = [] } = store.getState();
        return edges.map((e) => ({ ...e }));
      },
      getEdge: (id2) => store.getState().edgeLookup.get(id2),
      setNodes,
      setEdges,
      addNodes: (payload) => {
        const newNodes = Array.isArray(payload) ? payload : [payload];
        batchContext.nodeQueue.push((nodes) => [...nodes, ...newNodes]);
      },
      addEdges: (payload) => {
        const newEdges = Array.isArray(payload) ? payload : [payload];
        batchContext.edgeQueue.push((edges) => [...edges, ...newEdges]);
      },
      toObject: () => {
        const { nodes = [], edges = [], transform: transform2 } = store.getState();
        const [x, y, zoom3] = transform2;
        return {
          nodes: nodes.map((n) => ({ ...n })),
          edges: edges.map((e) => ({ ...e })),
          viewport: {
            x,
            y,
            zoom: zoom3
          }
        };
      },
      deleteElements: async ({ nodes: nodesToRemove = [], edges: edgesToRemove = [] }) => {
        const { nodes, edges, onNodesDelete, onEdgesDelete, triggerNodeChanges, triggerEdgeChanges, onDelete, onBeforeDelete } = store.getState();
        const { nodes: matchingNodes, edges: matchingEdges } = await getElementsToRemove({
          nodesToRemove,
          edgesToRemove,
          nodes,
          edges,
          onBeforeDelete
        });
        const hasMatchingEdges = matchingEdges.length > 0;
        const hasMatchingNodes = matchingNodes.length > 0;
        if (hasMatchingEdges) {
          const edgeChanges = matchingEdges.map(elementToRemoveChange);
          onEdgesDelete?.(matchingEdges);
          triggerEdgeChanges(edgeChanges);
        }
        if (hasMatchingNodes) {
          const nodeChanges = matchingNodes.map(elementToRemoveChange);
          onNodesDelete?.(matchingNodes);
          triggerNodeChanges(nodeChanges);
        }
        if (hasMatchingNodes || hasMatchingEdges) {
          onDelete?.({ nodes: matchingNodes, edges: matchingEdges });
        }
        return { deletedNodes: matchingNodes, deletedEdges: matchingEdges };
      },
      /**
       * Partial is defined as "the 2 nodes/areas are intersecting partially".
       * If a is contained in b or b is contained in a, they are both
       * considered fully intersecting.
       */
      getIntersectingNodes: (nodeOrRect, partially = true, nodes) => {
        const isRect = isRectObject(nodeOrRect);
        const nodeRect = isRect ? nodeOrRect : getNodeRect(nodeOrRect);
        const hasNodesOption = nodes !== void 0;
        if (!nodeRect) {
          return [];
        }
        const { nodeOrigin } = store.getState();
        return (nodes || store.getState().nodes).filter((n) => {
          const internalNode = store.getState().nodeLookup.get(n.id);
          if (internalNode && !isRect && (n.id === nodeOrRect.id || !internalNode.internals.positionAbsolute)) {
            return false;
          }
          const currNodeRect = nodeToRect(hasNodesOption ? n : internalNode, nodeOrigin);
          const overlappingArea = getOverlappingArea(currNodeRect, nodeRect);
          const partiallyVisible = partially && overlappingArea > 0;
          return partiallyVisible || overlappingArea >= currNodeRect.width * currNodeRect.height || overlappingArea >= nodeRect.width * nodeRect.height;
        });
      },
      isNodeIntersecting: (nodeOrRect, area, partially = true) => {
        const isRect = isRectObject(nodeOrRect);
        const nodeRect = isRect ? nodeOrRect : getNodeRect(nodeOrRect);
        if (!nodeRect) {
          return false;
        }
        const overlappingArea = getOverlappingArea(nodeRect, area);
        const partiallyVisible = partially && overlappingArea > 0;
        return partiallyVisible || overlappingArea >= area.width * area.height || overlappingArea >= nodeRect.width * nodeRect.height;
      },
      updateNode,
      updateNodeData: (id2, dataUpdate, options = { replace: false }) => {
        updateNode(id2, (node) => {
          const nextData = typeof dataUpdate === "function" ? dataUpdate(node) : dataUpdate;
          return options.replace ? { ...node, data: nextData } : { ...node, data: { ...node.data, ...nextData } };
        }, options);
      },
      updateEdge,
      updateEdgeData: (id2, dataUpdate, options = { replace: false }) => {
        updateEdge(id2, (edge) => {
          const nextData = typeof dataUpdate === "function" ? dataUpdate(edge) : dataUpdate;
          return options.replace ? { ...edge, data: nextData } : { ...edge, data: { ...edge.data, ...nextData } };
        }, options);
      },
      getNodesBounds: (nodes) => {
        const { nodeLookup, nodeOrigin } = store.getState();
        return getNodesBounds(nodes, { nodeLookup, nodeOrigin });
      },
      getHandleConnections: ({ type, id: id2, nodeId }) => Array.from(store.getState().connectionLookup.get(`${nodeId}-${type}${id2 ? `-${id2}` : ""}`)?.values() ?? []),
      getNodeConnections: ({ type, handleId, nodeId }) => Array.from(store.getState().connectionLookup.get(`${nodeId}${type ? handleId ? `-${type}-${handleId}` : `-${type}` : ""}`)?.values() ?? []),
      fitView: async (options) => {
        const fitViewResolver = store.getState().fitViewResolver ?? withResolvers();
        store.setState({ fitViewQueued: true, fitViewOptions: options, fitViewResolver });
        batchContext.nodeQueue.push((nodes) => [...nodes]);
        return fitViewResolver.promise;
      }
    };
  }, []);
  return (0, import_react2.useMemo)(() => {
    return {
      ...generalHelper,
      ...viewportHelper,
      viewportInitialized
    };
  }, [viewportInitialized]);
}
var selected = (item) => item.selected;
var win$1 = typeof window !== "undefined" ? window : void 0;
function useGlobalKeyHandler({ deleteKeyCode, multiSelectionKeyCode }) {
  const store = useStoreApi();
  const { deleteElements } = useReactFlow();
  const deleteKeyPressed = useKeyPress(deleteKeyCode, { actInsideInputWithModifier: false });
  const multiSelectionKeyPressed = useKeyPress(multiSelectionKeyCode, { target: win$1 });
  (0, import_react2.useEffect)(() => {
    if (deleteKeyPressed) {
      const { edges, nodes } = store.getState();
      deleteElements({ nodes: nodes.filter(selected), edges: edges.filter(selected) });
      store.setState({ nodesSelectionActive: false });
    }
  }, [deleteKeyPressed]);
  (0, import_react2.useEffect)(() => {
    store.setState({ multiSelectionActive: multiSelectionKeyPressed });
  }, [multiSelectionKeyPressed]);
}
function useResizeHandler(domNode) {
  const store = useStoreApi();
  (0, import_react2.useEffect)(() => {
    const updateDimensions = () => {
      if (!domNode.current || !(domNode.current.checkVisibility?.() ?? true)) {
        return false;
      }
      const size = getDimensions(domNode.current);
      if (size.height === 0 || size.width === 0) {
        store.getState().onError?.("004", errorMessages["error004"]());
      }
      store.setState({ width: size.width || 500, height: size.height || 500 });
    };
    if (domNode.current) {
      updateDimensions();
      window.addEventListener("resize", updateDimensions);
      const resizeObserver = new ResizeObserver(() => updateDimensions());
      resizeObserver.observe(domNode.current);
      return () => {
        window.removeEventListener("resize", updateDimensions);
        resizeObserver.disconnect();
      };
    }
  }, []);
}
var containerStyle = {
  position: "absolute",
  width: "100%",
  height: "100%",
  top: 0,
  left: 0
};
var selector$i = (s) => ({
  userSelectionActive: s.userSelectionActive,
  lib: s.lib,
  connectionInProgress: s.connection.inProgress
});
function ZoomPane({ onPaneContextMenu, zoomOnScroll = true, zoomOnPinch = true, panOnScroll = false, panActivationKeyPressed, panOnScrollSpeed = 0.5, panOnScrollMode = PanOnScrollMode.Free, zoomOnDoubleClick = true, panOnDrag = true, defaultViewport: defaultViewport2, translateExtent, minZoom, maxZoom, zoomActivationKeyCode, preventScrolling = true, children: children2, noWheelClassName, noPanClassName, onViewportChange, isControlledViewport, paneClickDistance, selectionOnDrag }) {
  const store = useStoreApi();
  const zoomPane = (0, import_react2.useRef)(null);
  const { userSelectionActive, lib, connectionInProgress } = useStore(selector$i, shallow$1);
  const zoomActivationKeyPressed = useKeyPress(zoomActivationKeyCode);
  const panZoom = (0, import_react2.useRef)();
  useResizeHandler(zoomPane);
  const onTransformChange = (0, import_react2.useCallback)((transform2) => {
    onViewportChange?.({ x: transform2[0], y: transform2[1], zoom: transform2[2] });
    if (!isControlledViewport) {
      store.setState({ transform: transform2 });
    }
  }, [onViewportChange, isControlledViewport]);
  (0, import_react2.useEffect)(() => {
    if (zoomPane.current) {
      panZoom.current = XYPanZoom({
        domNode: zoomPane.current,
        minZoom,
        maxZoom,
        translateExtent,
        viewport: defaultViewport2,
        onDraggingChange: (paneDragging) => store.setState((prevState) => prevState.paneDragging === paneDragging ? prevState : { paneDragging }),
        onPanZoomStart: (event, vp) => {
          const { onViewportChangeStart, onMoveStart } = store.getState();
          onMoveStart?.(event, vp);
          onViewportChangeStart?.(vp);
        },
        onPanZoom: (event, vp) => {
          const { onViewportChange: onViewportChange2, onMove } = store.getState();
          onMove?.(event, vp);
          onViewportChange2?.(vp);
        },
        onPanZoomEnd: (event, vp) => {
          const { onViewportChangeEnd, onMoveEnd } = store.getState();
          onMoveEnd?.(event, vp);
          onViewportChangeEnd?.(vp);
        }
      });
      const { x, y, zoom: zoom3 } = panZoom.current.getViewport();
      store.setState({
        panZoom: panZoom.current,
        transform: [x, y, zoom3],
        domNode: zoomPane.current.closest(".react-flow")
      });
      return () => {
        panZoom.current?.destroy();
      };
    }
  }, []);
  (0, import_react2.useEffect)(() => {
    panZoom.current?.update({
      onPaneContextMenu,
      zoomOnScroll,
      zoomOnPinch,
      panOnScroll,
      panActivationKeyPressed,
      panOnScrollSpeed,
      panOnScrollMode,
      zoomOnDoubleClick,
      panOnDrag,
      zoomActivationKeyPressed,
      preventScrolling,
      noPanClassName,
      userSelectionActive,
      noWheelClassName,
      lib,
      onTransformChange,
      connectionInProgress,
      selectionOnDrag,
      paneClickDistance
    });
  }, [
    onPaneContextMenu,
    zoomOnScroll,
    zoomOnPinch,
    panOnScroll,
    panActivationKeyPressed,
    panOnScrollSpeed,
    panOnScrollMode,
    zoomOnDoubleClick,
    panOnDrag,
    zoomActivationKeyPressed,
    preventScrolling,
    noPanClassName,
    userSelectionActive,
    noWheelClassName,
    lib,
    onTransformChange,
    connectionInProgress,
    selectionOnDrag,
    paneClickDistance
  ]);
  return (0, import_jsx_runtime.jsx)("div", { className: "react-flow__renderer", ref: zoomPane, style: containerStyle, children: children2 });
}
var selector$h = (s) => ({
  userSelectionActive: s.userSelectionActive,
  userSelectionRect: s.userSelectionRect
});
function UserSelection() {
  const { userSelectionActive, userSelectionRect } = useStore(selector$h, shallow$1);
  const isActive = userSelectionActive && userSelectionRect;
  if (!isActive) {
    return null;
  }
  return (0, import_jsx_runtime.jsx)("div", { className: "react-flow__selection react-flow__container", style: {
    width: userSelectionRect.width,
    height: userSelectionRect.height,
    transform: `translate(${userSelectionRect.x}px, ${userSelectionRect.y}px)`
  } });
}
var wrapHandler = (handler, containerRef) => {
  return (event) => {
    if (event.target !== containerRef.current) {
      return;
    }
    handler?.(event);
  };
};
var selector$g = (s) => ({
  userSelectionActive: s.userSelectionActive,
  elementsSelectable: s.elementsSelectable,
  dragging: s.paneDragging,
  panBy: s.panBy,
  autoPanSpeed: s.autoPanSpeed
});
function Pane({ isSelecting, selectionKeyPressed, selectionMode = SelectionMode.Full, panOnDrag, autoPanOnSelection, paneClickDistance, selectionOnDrag, onSelectionStart, onSelectionEnd, onPaneClick, onPaneContextMenu, onPaneScroll, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, children: children2 }) {
  const autoPanId = (0, import_react2.useRef)(0);
  const store = useStoreApi();
  const { userSelectionActive, elementsSelectable, dragging, panBy: panBy2, autoPanSpeed } = useStore(selector$g, shallow$1);
  const isSelectionEnabled = elementsSelectable && (isSelecting || userSelectionActive);
  const container = (0, import_react2.useRef)(null);
  const containerBounds = (0, import_react2.useRef)();
  const selectedNodeIds = (0, import_react2.useRef)(/* @__PURE__ */ new Set());
  const selectedEdgeIds = (0, import_react2.useRef)(/* @__PURE__ */ new Set());
  const connectionEndedOnPane = (0, import_react2.useRef)(false);
  const selectionInProgress = (0, import_react2.useRef)(false);
  const position = (0, import_react2.useRef)({ x: 0, y: 0 });
  const autoPanStarted = (0, import_react2.useRef)(false);
  const onClick = (event) => {
    if (selectionInProgress.current || connectionEndedOnPane.current || store.getState().connection.inProgress) {
      selectionInProgress.current = false;
      connectionEndedOnPane.current = false;
      return;
    }
    const { connectionClickStartHandle, connection, onClickConnectEnd, resetSelectedElements } = store.getState();
    if (connectionClickStartHandle) {
      const connectionClone = structuredClone(connection);
      delete connectionClone.inProgress;
      connectionClone.toPosition = connectionClone.toHandle ? connectionClone.toHandle.position : null;
      onClickConnectEnd?.(event.nativeEvent, connectionClone);
      store.setState({ connectionClickStartHandle: null });
    }
    onPaneClick?.(event);
    resetSelectedElements();
    store.setState({ nodesSelectionActive: false });
  };
  const onContextMenu = (event) => {
    if (Array.isArray(panOnDrag) && panOnDrag?.includes(2)) {
      event.preventDefault();
      return;
    }
    onPaneContextMenu?.(event);
  };
  const onWheel = onPaneScroll ? (event) => onPaneScroll(event) : void 0;
  const onClickCapture = (event) => {
    if (selectionInProgress.current) {
      event.stopPropagation();
      selectionInProgress.current = false;
    }
  };
  const onPointerDownCapture = (event) => {
    if (event.pointerType === "touch" && panOnDrag !== false && !selectionKeyPressed) {
      return;
    }
    const { domNode, transform: transform2 } = store.getState();
    containerBounds.current = domNode?.getBoundingClientRect();
    if (!containerBounds.current)
      return;
    const eventTargetIsContainer = event.target === container.current;
    const isNoKeyEvent = !eventTargetIsContainer && !!event.target.closest(".nokey");
    const isSelectionActive = selectionOnDrag && eventTargetIsContainer || selectionKeyPressed;
    if (isNoKeyEvent || !isSelecting || !isSelectionActive || event.button !== 0 || !event.isPrimary) {
      return;
    }
    event.target?.setPointerCapture?.(event.pointerId);
    selectionInProgress.current = false;
    const { x, y } = getEventPosition(event.nativeEvent, containerBounds.current);
    const userSelectionStartPosition = pointToRendererPoint({ x, y }, transform2);
    store.setState({
      userSelectionRect: {
        width: 0,
        height: 0,
        startX: userSelectionStartPosition.x,
        startY: userSelectionStartPosition.y,
        x,
        y
      }
    });
    if (!eventTargetIsContainer) {
      event.stopPropagation();
      event.preventDefault();
    }
  };
  function commitUserSelectionRect(mouseX, mouseY) {
    const { userSelectionRect } = store.getState();
    if (!userSelectionRect) {
      return;
    }
    const { transform: transform2, nodeLookup, edgeLookup, connectionLookup, triggerNodeChanges, triggerEdgeChanges, defaultEdgeOptions } = store.getState();
    const userStartPosition = { x: userSelectionRect.startX, y: userSelectionRect.startY };
    const { x: screenStartX, y: screenStartY } = rendererPointToPoint(userStartPosition, transform2);
    const nextUserSelectRect = {
      startX: userStartPosition.x,
      startY: userStartPosition.y,
      x: mouseX < screenStartX ? mouseX : screenStartX,
      y: mouseY < screenStartY ? mouseY : screenStartY,
      width: Math.abs(mouseX - screenStartX),
      height: Math.abs(mouseY - screenStartY)
    };
    const prevSelectedNodeIds = selectedNodeIds.current;
    const prevSelectedEdgeIds = selectedEdgeIds.current;
    selectedNodeIds.current = new Set(getNodesInside(nodeLookup, nextUserSelectRect, transform2, selectionMode === SelectionMode.Partial, true).map((node) => node.id));
    selectedEdgeIds.current = /* @__PURE__ */ new Set();
    const edgesSelectable = defaultEdgeOptions?.selectable ?? true;
    for (const nodeId of selectedNodeIds.current) {
      const connections = connectionLookup.get(nodeId);
      if (!connections)
        continue;
      for (const { edgeId } of connections.values()) {
        const edge = edgeLookup.get(edgeId);
        if (edge && (edge.selectable ?? edgesSelectable)) {
          selectedEdgeIds.current.add(edgeId);
        }
      }
    }
    if (!areSetsEqual(prevSelectedNodeIds, selectedNodeIds.current)) {
      const changes = getSelectionChanges(nodeLookup, selectedNodeIds.current);
      triggerNodeChanges(changes);
    }
    if (!areSetsEqual(prevSelectedEdgeIds, selectedEdgeIds.current)) {
      const changes = getSelectionChanges(edgeLookup, selectedEdgeIds.current);
      triggerEdgeChanges(changes);
    }
    store.setState({
      userSelectionRect: nextUserSelectRect,
      userSelectionActive: true,
      nodesSelectionActive: false
    });
  }
  function autoPan() {
    if (!autoPanOnSelection || !containerBounds.current) {
      return;
    }
    const [x, y] = calcAutoPan(position.current, containerBounds.current, autoPanSpeed);
    panBy2({ x, y }).then((panned) => {
      if (!selectionInProgress.current || !panned) {
        autoPanId.current = requestAnimationFrame(autoPan);
        return;
      }
      const { x: mx, y: my } = position.current;
      commitUserSelectionRect(mx, my);
      autoPanId.current = requestAnimationFrame(autoPan);
    });
  }
  const cleanupAutoPan = () => {
    cancelAnimationFrame(autoPanId.current);
    autoPanId.current = 0;
    autoPanStarted.current = false;
  };
  (0, import_react2.useEffect)(() => {
    return () => cleanupAutoPan();
  }, []);
  const onPointerMove = (event) => {
    const { userSelectionRect, transform: transform2, resetSelectedElements } = store.getState();
    if (!containerBounds.current || !userSelectionRect) {
      return;
    }
    const { x: mouseX, y: mouseY } = getEventPosition(event.nativeEvent, containerBounds.current);
    position.current = { x: mouseX, y: mouseY };
    const screenStart = rendererPointToPoint({ x: userSelectionRect.startX, y: userSelectionRect.startY }, transform2);
    if (!selectionInProgress.current) {
      const requiredDistance = selectionKeyPressed ? 0 : paneClickDistance;
      const distance2 = Math.hypot(mouseX - screenStart.x, mouseY - screenStart.y);
      if (distance2 <= requiredDistance) {
        return;
      }
      resetSelectedElements();
      onSelectionStart?.(event);
    }
    selectionInProgress.current = true;
    if (!autoPanStarted.current) {
      autoPan();
      autoPanStarted.current = true;
    }
    commitUserSelectionRect(mouseX, mouseY);
  };
  const onPointerUp = (event) => {
    if (!isSelectionEnabled) {
      if (event.target === container.current && store.getState().connection.inProgress) {
        connectionEndedOnPane.current = true;
      }
      return;
    }
    if (event.button !== 0) {
      return;
    }
    event.target?.releasePointerCapture?.(event.pointerId);
    if (!userSelectionActive && event.target === container.current && store.getState().userSelectionRect) {
      onClick?.(event);
    }
    store.setState({
      userSelectionActive: false,
      userSelectionRect: null
    });
    if (selectionInProgress.current) {
      onSelectionEnd?.(event);
      store.setState({
        nodesSelectionActive: selectedNodeIds.current.size > 0
      });
    }
    cleanupAutoPan();
  };
  const onPointerCancel = (event) => {
    event.target?.releasePointerCapture?.(event.pointerId);
    cleanupAutoPan();
  };
  const draggable = panOnDrag === true || Array.isArray(panOnDrag) && panOnDrag.includes(0);
  return (0, import_jsx_runtime.jsxs)("div", { className: cc(["react-flow__pane", { draggable, dragging, selection: isSelecting }]), onClick: isSelectionEnabled ? void 0 : wrapHandler(onClick, container), onContextMenu: wrapHandler(onContextMenu, container), onWheel: wrapHandler(onWheel, container), onPointerEnter: isSelectionEnabled ? void 0 : onPaneMouseEnter, onPointerMove: isSelectionEnabled ? onPointerMove : onPaneMouseMove, onPointerUp, onPointerCancel: isSelectionEnabled ? onPointerCancel : void 0, onPointerDownCapture: isSelectionEnabled ? onPointerDownCapture : void 0, onClickCapture: isSelectionEnabled ? onClickCapture : void 0, onPointerLeave: onPaneMouseLeave, ref: container, style: containerStyle, children: [children2, (0, import_jsx_runtime.jsx)(UserSelection, {})] });
}
function handleNodeClick({ id: id2, store, unselect = false, nodeRef }) {
  const { addSelectedNodes, unselectNodesAndEdges, multiSelectionActive, nodeLookup, onError } = store.getState();
  const node = nodeLookup.get(id2);
  if (!node) {
    onError?.("012", errorMessages["error012"](id2));
    return;
  }
  store.setState({ nodesSelectionActive: false });
  if (!node.selected) {
    addSelectedNodes([id2]);
  } else if (unselect || node.selected && multiSelectionActive) {
    unselectNodesAndEdges({ nodes: [node], edges: [] });
    requestAnimationFrame(() => nodeRef?.current?.blur());
  }
}
function useDrag({ nodeRef, disabled = false, noDragClassName, handleSelector, nodeId, isSelectable, nodeClickDistance }) {
  const store = useStoreApi();
  const [dragging, setDragging] = (0, import_react2.useState)(false);
  const xyDrag = (0, import_react2.useRef)();
  (0, import_react2.useEffect)(() => {
    if (disabled) {
      return;
    }
    xyDrag.current = XYDrag({
      getStoreItems: () => store.getState(),
      onNodeMouseDown: (id2) => {
        handleNodeClick({
          id: id2,
          store,
          nodeRef
        });
      },
      onDragStart: () => {
        setDragging(true);
      },
      onDragStop: () => {
        setDragging(false);
      }
    });
    return () => {
      xyDrag.current?.destroy();
      xyDrag.current = void 0;
    };
  }, [disabled, store, nodeRef]);
  (0, import_react2.useEffect)(() => {
    if (disabled || !nodeRef.current || !xyDrag.current) {
      return;
    }
    xyDrag.current.update({
      noDragClassName,
      handleSelector,
      domNode: nodeRef.current,
      isSelectable,
      nodeId,
      nodeClickDistance
    });
  }, [noDragClassName, handleSelector, disabled, isSelectable, nodeRef, nodeId, nodeClickDistance]);
  return dragging;
}
var selectedAndDraggable = (nodesDraggable) => (n) => n.selected && (n.draggable || nodesDraggable && typeof n.draggable === "undefined");
function useMoveSelectedNodes() {
  const store = useStoreApi();
  const moveSelectedNodes = (0, import_react2.useCallback)((params) => {
    const { nodeExtent, snapToGrid, snapGrid, nodesDraggable, onError, updateNodePositions, nodeLookup, nodeOrigin } = store.getState();
    const nodeUpdates = /* @__PURE__ */ new Map();
    const isSelected = selectedAndDraggable(nodesDraggable);
    const xVelo = snapToGrid ? snapGrid[0] : 5;
    const yVelo = snapToGrid ? snapGrid[1] : 5;
    const xDiff = params.direction.x * xVelo * params.factor;
    const yDiff = params.direction.y * yVelo * params.factor;
    for (const [, node] of nodeLookup) {
      if (!isSelected(node)) {
        continue;
      }
      let nextPosition = {
        x: node.internals.positionAbsolute.x + xDiff,
        y: node.internals.positionAbsolute.y + yDiff
      };
      if (snapToGrid) {
        nextPosition = snapPosition(nextPosition, snapGrid);
      }
      const { position, positionAbsolute } = calculateNodePosition({
        nodeId: node.id,
        nextPosition,
        nodeLookup,
        nodeExtent,
        nodeOrigin,
        onError
      });
      node.position = position;
      node.internals.positionAbsolute = positionAbsolute;
      nodeUpdates.set(node.id, node);
    }
    updateNodePositions(nodeUpdates);
  }, []);
  return moveSelectedNodes;
}
var NodeIdContext = (0, import_react2.createContext)(null);
var Provider = NodeIdContext.Provider;
NodeIdContext.Consumer;
var useNodeId = () => {
  const nodeId = (0, import_react2.useContext)(NodeIdContext);
  return nodeId;
};
var selector$f = (s) => ({
  connectOnClick: s.connectOnClick,
  noPanClassName: s.noPanClassName,
  rfId: s.rfId
});
var HandleConfigContext = (0, import_react2.createContext)(null);
function HandleConfigProvider({ children: children2 }) {
  const config = useStore(selector$f, shallow$1);
  return (0, import_jsx_runtime.jsx)(HandleConfigContext.Provider, { value: config, children: children2 });
}
function useHandleConfig() {
  const config = (0, import_react2.useContext)(HandleConfigContext);
  if (!config) {
    throw new Error("useHandleConfig must be used within a HandleConfigProvider");
  }
  return config;
}
var idleConnectingState = {
  connectingFrom: false,
  connectingTo: false,
  clickConnecting: false,
  isPossibleEndHandle: true,
  connectionInProcess: false,
  clickConnectionInProcess: false,
  valid: false
};
var connectingSelector = (nodeId, handleId, type) => (state) => {
  const { connectionClickStartHandle: clickHandle, connectionMode, connection } = state;
  const { fromHandle, toHandle, isValid } = connection;
  if (!fromHandle && !clickHandle) {
    return idleConnectingState;
  }
  const connectingTo = toHandle?.nodeId === nodeId && toHandle?.id === handleId && toHandle?.type === type;
  return {
    connectingFrom: fromHandle?.nodeId === nodeId && fromHandle?.id === handleId && fromHandle?.type === type,
    connectingTo,
    clickConnecting: clickHandle?.nodeId === nodeId && clickHandle?.id === handleId && clickHandle?.type === type,
    isPossibleEndHandle: connectionMode === ConnectionMode.Strict ? fromHandle?.type !== type : nodeId !== fromHandle?.nodeId || handleId !== fromHandle?.id,
    connectionInProcess: !!fromHandle,
    clickConnectionInProcess: !!clickHandle,
    valid: connectingTo && isValid
  };
};
function HandleComponent({ type = "source", position = Position.Top, isValidConnection, isConnectable = true, isConnectableStart = true, isConnectableEnd = true, id: id2, onConnect, children: children2, className, onMouseDown, onTouchStart, ...rest }, ref) {
  const handleId = id2 || null;
  const isTarget = type === "target";
  const store = useStoreApi();
  const nodeId = useNodeId();
  const { connectOnClick, noPanClassName, rfId } = useHandleConfig();
  const { connectingFrom, connectingTo, clickConnecting, isPossibleEndHandle, connectionInProcess, clickConnectionInProcess, valid } = useStore(connectingSelector(nodeId, handleId, type), shallow$1);
  if (!nodeId) {
    store.getState().onError?.("010", errorMessages["error010"]());
  }
  const onConnectExtended = (params) => {
    const { defaultEdgeOptions, onConnect: onConnectAction, hasDefaultEdges } = store.getState();
    const edgeParams = {
      ...defaultEdgeOptions,
      ...params
    };
    if (hasDefaultEdges) {
      const { edges, setEdges, onError } = store.getState();
      setEdges(addEdge2(edgeParams, edges, { onError }));
    }
    onConnectAction?.(edgeParams);
    onConnect?.(edgeParams);
  };
  const onPointerDown2 = (event) => {
    if (!nodeId) {
      return;
    }
    const isMouseTriggered = isMouseEvent(event.nativeEvent);
    if (isConnectableStart && (isMouseTriggered && event.button === 0 || !isMouseTriggered)) {
      const currentStore = store.getState();
      XYHandle.onPointerDown(event.nativeEvent, {
        handleDomNode: event.currentTarget,
        autoPanOnConnect: currentStore.autoPanOnConnect,
        connectionMode: currentStore.connectionMode,
        connectionRadius: currentStore.connectionRadius,
        domNode: currentStore.domNode,
        nodeLookup: currentStore.nodeLookup,
        lib: currentStore.lib,
        isTarget,
        handleId,
        nodeId,
        flowId: currentStore.rfId,
        panBy: currentStore.panBy,
        cancelConnection: currentStore.cancelConnection,
        onConnectStart: currentStore.onConnectStart,
        onConnectEnd: (...args) => store.getState().onConnectEnd?.(...args),
        updateConnection: currentStore.updateConnection,
        onConnect: onConnectExtended,
        isValidConnection: isValidConnection || ((...args) => store.getState().isValidConnection?.(...args) ?? true),
        getTransform: () => store.getState().transform,
        getFromHandle: () => store.getState().connection.fromHandle,
        autoPanSpeed: currentStore.autoPanSpeed,
        dragThreshold: currentStore.connectionDragThreshold
      });
    }
    if (isMouseTriggered) {
      onMouseDown?.(event);
    } else {
      onTouchStart?.(event);
    }
  };
  const onClick = (event) => {
    const { onClickConnectStart, onClickConnectEnd, connectionClickStartHandle, connectionMode, isValidConnection: isValidConnectionStore, lib, rfId: flowId, nodeLookup, connection: connectionState } = store.getState();
    if (!nodeId || !connectionClickStartHandle && !isConnectableStart) {
      return;
    }
    if (!connectionClickStartHandle) {
      onClickConnectStart?.(event.nativeEvent, { nodeId, handleId, handleType: type });
      store.setState({ connectionClickStartHandle: { nodeId, type, id: handleId } });
      return;
    }
    const doc = getHostForElement(event.target);
    const isValidConnectionHandler = isValidConnection || isValidConnectionStore;
    const { connection, isValid } = XYHandle.isValid(event.nativeEvent, {
      handle: {
        nodeId,
        id: handleId,
        type
      },
      connectionMode,
      fromNodeId: connectionClickStartHandle.nodeId,
      fromHandleId: connectionClickStartHandle.id || null,
      fromType: connectionClickStartHandle.type,
      isValidConnection: isValidConnectionHandler,
      flowId,
      doc,
      lib,
      nodeLookup
    });
    if (isValid && connection) {
      onConnectExtended(connection);
    }
    const connectionClone = structuredClone(connectionState);
    delete connectionClone.inProgress;
    connectionClone.toPosition = connectionClone.toHandle ? connectionClone.toHandle.position : null;
    onClickConnectEnd?.(event, connectionClone);
    store.setState({ connectionClickStartHandle: null });
  };
  return (0, import_jsx_runtime.jsx)("div", { "data-handleid": handleId, "data-nodeid": nodeId, "data-handlepos": position, "data-id": `${rfId}-${nodeId}-${handleId}-${type}`, className: cc([
    "react-flow__handle",
    `react-flow__handle-${position}`,
    "nodrag",
    noPanClassName,
    className,
    {
      source: !isTarget,
      target: isTarget,
      connectable: isConnectable,
      connectablestart: isConnectableStart,
      connectableend: isConnectableEnd,
      clickconnecting: clickConnecting,
      connectingfrom: connectingFrom,
      connectingto: connectingTo,
      valid,
      /*
       * shows where you can start a connection from
       * and where you can end it while connecting
       */
      connectionindicator: isConnectable && (!connectionInProcess || isPossibleEndHandle) && (connectionInProcess || clickConnectionInProcess ? isConnectableEnd : isConnectableStart)
    }
  ]), onMouseDown: onPointerDown2, onTouchStart: onPointerDown2, onClick: connectOnClick ? onClick : void 0, ref, ...rest, children: children2 });
}
var Handle = (0, import_react2.memo)(fixedForwardRef(HandleComponent));
function InputNode({ data, isConnectable, sourcePosition = Position.Bottom }) {
  return (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [data?.label, (0, import_jsx_runtime.jsx)(Handle, { type: "source", position: sourcePosition, isConnectable })] });
}
function DefaultNode({ data, isConnectable, targetPosition = Position.Top, sourcePosition = Position.Bottom }) {
  return (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [(0, import_jsx_runtime.jsx)(Handle, { type: "target", position: targetPosition, isConnectable }), data?.label, (0, import_jsx_runtime.jsx)(Handle, { type: "source", position: sourcePosition, isConnectable })] });
}
function GroupNode() {
  return null;
}
function OutputNode({ data, isConnectable, targetPosition = Position.Top }) {
  return (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [(0, import_jsx_runtime.jsx)(Handle, { type: "target", position: targetPosition, isConnectable }), data?.label] });
}
var arrowKeyDiffs = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }
};
var builtinNodeTypes = {
  input: InputNode,
  default: DefaultNode,
  output: OutputNode,
  group: GroupNode
};
function getNodeInlineStyleDimensions(node) {
  if (node.internals.handleBounds === void 0) {
    return {
      width: node.width ?? node.initialWidth ?? node.style?.width,
      height: node.height ?? node.initialHeight ?? node.style?.height
    };
  }
  return {
    width: node.width ?? node.style?.width,
    height: node.height ?? node.style?.height
  };
}
var selector$e = (s) => {
  const { width, height, x, y } = getInternalNodesBounds(s.nodeLookup, {
    filter: (node) => !!node.selected
  });
  return {
    width: isNumeric(width) ? width : null,
    height: isNumeric(height) ? height : null,
    userSelectionActive: s.userSelectionActive,
    transformString: `translate(${s.transform[0]}px,${s.transform[1]}px) scale(${s.transform[2]}) translate(${x}px,${y}px)`
  };
};
function NodesSelection({ onSelectionContextMenu, noPanClassName, disableKeyboardA11y }) {
  const store = useStoreApi();
  const { width, height, transformString, userSelectionActive } = useStore(selector$e, shallow$1);
  const moveSelectedNodes = useMoveSelectedNodes();
  const nodeRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    if (!disableKeyboardA11y) {
      nodeRef.current?.focus({
        preventScroll: true
      });
    }
  }, [disableKeyboardA11y]);
  const shouldRender = !userSelectionActive && width !== null && height !== null;
  useDrag({
    nodeRef,
    disabled: !shouldRender
  });
  if (!shouldRender) {
    return null;
  }
  const onContextMenu = onSelectionContextMenu ? (event) => {
    const selectedNodes = store.getState().nodes.filter((n) => n.selected);
    onSelectionContextMenu(event, selectedNodes);
  } : void 0;
  const onKeyDown = (event) => {
    if (Object.prototype.hasOwnProperty.call(arrowKeyDiffs, event.key)) {
      event.preventDefault();
      moveSelectedNodes({
        direction: arrowKeyDiffs[event.key],
        factor: event.shiftKey ? 4 : 1
      });
    }
  };
  return (0, import_jsx_runtime.jsx)("div", { className: cc(["react-flow__nodesselection", "react-flow__container", noPanClassName]), style: {
    transform: transformString
  }, children: (0, import_jsx_runtime.jsx)("div", { ref: nodeRef, className: "react-flow__nodesselection-rect", onContextMenu, tabIndex: disableKeyboardA11y ? void 0 : -1, onKeyDown: disableKeyboardA11y ? void 0 : onKeyDown, style: {
    width,
    height
  } }) });
}
var win = typeof window !== "undefined" ? window : void 0;
var selector$d = (s) => {
  return { nodesSelectionActive: s.nodesSelectionActive, userSelectionActive: s.userSelectionActive };
};
function FlowRendererComponent({ children: children2, onPaneClick, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, onPaneContextMenu, onPaneScroll, paneClickDistance, deleteKeyCode, selectionKeyCode, selectionOnDrag, selectionMode, onSelectionStart, onSelectionEnd, multiSelectionKeyCode, panActivationKeyCode, zoomActivationKeyCode, elementsSelectable, zoomOnScroll, zoomOnPinch, panOnScroll: _panOnScroll, panOnScrollSpeed, panOnScrollMode, zoomOnDoubleClick, panOnDrag: _panOnDrag, autoPanOnSelection, defaultViewport: defaultViewport2, translateExtent, minZoom, maxZoom, preventScrolling, onSelectionContextMenu, noWheelClassName, noPanClassName, disableKeyboardA11y, onViewportChange, isControlledViewport }) {
  const { nodesSelectionActive, userSelectionActive } = useStore(selector$d, shallow$1);
  const selectionKeyPressed = useKeyPress(selectionKeyCode, { target: win });
  const panActivationKeyPressed = useKeyPress(panActivationKeyCode, { target: win });
  const panOnDrag = panActivationKeyPressed || _panOnDrag;
  const panOnScroll = panActivationKeyPressed || _panOnScroll;
  const _selectionOnDrag = selectionOnDrag && panOnDrag !== true;
  const isSelecting = selectionKeyPressed || userSelectionActive || _selectionOnDrag;
  useGlobalKeyHandler({ deleteKeyCode, multiSelectionKeyCode });
  return (0, import_jsx_runtime.jsx)(ZoomPane, { onPaneContextMenu, elementsSelectable, zoomOnScroll, zoomOnPinch, panOnScroll, panActivationKeyPressed, panOnScrollSpeed, panOnScrollMode, zoomOnDoubleClick, panOnDrag: !selectionKeyPressed && panOnDrag, defaultViewport: defaultViewport2, translateExtent, minZoom, maxZoom, zoomActivationKeyCode, preventScrolling, noWheelClassName, noPanClassName, onViewportChange, isControlledViewport, paneClickDistance, selectionOnDrag: _selectionOnDrag, children: (0, import_jsx_runtime.jsxs)(Pane, { onSelectionStart, onSelectionEnd, onPaneClick, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, onPaneContextMenu, onPaneScroll, panOnDrag, autoPanOnSelection, isSelecting: !!isSelecting, selectionMode, selectionKeyPressed, paneClickDistance, selectionOnDrag: _selectionOnDrag, children: [children2, nodesSelectionActive && (0, import_jsx_runtime.jsx)(NodesSelection, { onSelectionContextMenu, noPanClassName, disableKeyboardA11y })] }) });
}
FlowRendererComponent.displayName = "FlowRenderer";
var FlowRenderer = (0, import_react2.memo)(FlowRendererComponent);
var selector$c = (onlyRenderVisible) => (s) => {
  return onlyRenderVisible ? getNodesInside(s.nodeLookup, { x: 0, y: 0, width: s.width, height: s.height }, s.transform, true).map((node) => node.id) : Array.from(s.nodeLookup.keys());
};
function useVisibleNodeIds(onlyRenderVisible) {
  const nodeIds = useStore((0, import_react2.useCallback)(selector$c(onlyRenderVisible), [onlyRenderVisible]), shallow$1);
  return nodeIds;
}
var selector$b = (s) => s.updateNodeInternals;
function useResizeObserver() {
  const updateNodeInternals2 = useStore(selector$b);
  const [resizeObserver] = (0, import_react2.useState)(() => {
    if (typeof ResizeObserver === "undefined") {
      return null;
    }
    return new ResizeObserver((entries) => {
      const updates = /* @__PURE__ */ new Map();
      entries.forEach((entry) => {
        const id2 = entry.target.getAttribute("data-id");
        updates.set(id2, {
          id: id2,
          nodeElement: entry.target,
          force: true
        });
      });
      updateNodeInternals2(updates);
    });
  });
  (0, import_react2.useEffect)(() => {
    return () => {
      resizeObserver?.disconnect();
    };
  }, [resizeObserver]);
  return resizeObserver;
}
function useNodeObserver({ node, nodeType, hasDimensions, resizeObserver }) {
  const store = useStoreApi();
  const nodeRef = (0, import_react2.useRef)(null);
  const observedNode = (0, import_react2.useRef)(null);
  const prevSourcePosition = (0, import_react2.useRef)(node.sourcePosition);
  const prevTargetPosition = (0, import_react2.useRef)(node.targetPosition);
  const prevType = (0, import_react2.useRef)(nodeType);
  const isInitialized = hasDimensions && !!node.internals.handleBounds;
  (0, import_react2.useEffect)(() => {
    if (nodeRef.current && !node.hidden && (!isInitialized || observedNode.current !== nodeRef.current)) {
      if (observedNode.current) {
        resizeObserver?.unobserve(observedNode.current);
      }
      resizeObserver?.observe(nodeRef.current);
      observedNode.current = nodeRef.current;
    }
  }, [isInitialized, node.hidden]);
  (0, import_react2.useEffect)(() => {
    return () => {
      if (observedNode.current) {
        resizeObserver?.unobserve(observedNode.current);
        observedNode.current = null;
      }
    };
  }, []);
  (0, import_react2.useEffect)(() => {
    if (nodeRef.current) {
      const typeChanged = prevType.current !== nodeType;
      const sourcePosChanged = prevSourcePosition.current !== node.sourcePosition;
      const targetPosChanged = prevTargetPosition.current !== node.targetPosition;
      if (typeChanged || sourcePosChanged || targetPosChanged) {
        prevType.current = nodeType;
        prevSourcePosition.current = node.sourcePosition;
        prevTargetPosition.current = node.targetPosition;
        store.getState().updateNodeInternals(/* @__PURE__ */ new Map([[node.id, { id: node.id, nodeElement: nodeRef.current, force: true }]]));
      }
    }
  }, [node.id, nodeType, node.sourcePosition, node.targetPosition]);
  return nodeRef;
}
function NodeWrapper({ id: id2, onClick, onMouseEnter, onMouseMove, onMouseLeave, onContextMenu, onDoubleClick, nodesDraggable, elementsSelectable, nodesConnectable, nodesFocusable, resizeObserver, noDragClassName, noPanClassName, disableKeyboardA11y, rfId, nodeTypes, nodeClickDistance, onError }) {
  const { node, internals, isParent } = useStore((s) => {
    const node2 = s.nodeLookup.get(id2);
    const isParent2 = s.parentLookup.has(id2);
    return {
      node: node2,
      internals: node2.internals,
      isParent: isParent2
    };
  }, shallow$1);
  let nodeType = node.type || "default";
  let NodeComponent = nodeTypes?.[nodeType] || builtinNodeTypes[nodeType];
  if (NodeComponent === void 0) {
    onError?.("003", errorMessages["error003"](nodeType));
    nodeType = "default";
    NodeComponent = nodeTypes?.["default"] || builtinNodeTypes.default;
  }
  const isDraggable = !!(node.draggable || nodesDraggable && typeof node.draggable === "undefined");
  const isSelectable = !!(node.selectable || elementsSelectable && typeof node.selectable === "undefined");
  const isConnectable = !!(node.connectable || nodesConnectable && typeof node.connectable === "undefined");
  const isFocusable = !!(node.focusable || nodesFocusable && typeof node.focusable === "undefined");
  const store = useStoreApi();
  const hasDimensions = nodeHasDimensions(node);
  const nodeRef = useNodeObserver({ node, nodeType, hasDimensions, resizeObserver });
  const dragging = useDrag({
    nodeRef,
    disabled: node.hidden || !isDraggable,
    noDragClassName,
    handleSelector: node.dragHandle,
    nodeId: id2,
    isSelectable,
    nodeClickDistance
  });
  const moveSelectedNodes = useMoveSelectedNodes();
  if (node.hidden) {
    return null;
  }
  const nodeDimensions = getNodeDimensions(node);
  const inlineDimensions = getNodeInlineStyleDimensions(node);
  const hasPointerEvents = isSelectable || isDraggable || onClick || onMouseEnter || onMouseMove || onMouseLeave;
  const onMouseEnterHandler = onMouseEnter ? (event) => onMouseEnter(event, { ...internals.userNode }) : void 0;
  const onMouseMoveHandler = onMouseMove ? (event) => onMouseMove(event, { ...internals.userNode }) : void 0;
  const onMouseLeaveHandler = onMouseLeave ? (event) => onMouseLeave(event, { ...internals.userNode }) : void 0;
  const onContextMenuHandler = onContextMenu ? (event) => onContextMenu(event, { ...internals.userNode }) : void 0;
  const onDoubleClickHandler = onDoubleClick ? (event) => onDoubleClick(event, { ...internals.userNode }) : void 0;
  const onSelectNodeHandler = (event) => {
    const { selectNodesOnDrag, nodeDragThreshold } = store.getState();
    if (isSelectable && (!selectNodesOnDrag || !isDraggable || nodeDragThreshold > 0)) {
      handleNodeClick({
        id: id2,
        store,
        nodeRef
      });
    }
    if (onClick) {
      onClick(event, { ...internals.userNode });
    }
  };
  const onKeyDown = (event) => {
    if (isInputDOMNode(event.nativeEvent) || disableKeyboardA11y) {
      return;
    }
    if (elementSelectionKeys.includes(event.key) && isSelectable) {
      const unselect = event.key === "Escape";
      handleNodeClick({
        id: id2,
        store,
        unselect,
        nodeRef
      });
    } else if (isDraggable && node.selected && Object.prototype.hasOwnProperty.call(arrowKeyDiffs, event.key)) {
      event.preventDefault();
      const { ariaLabelConfig } = store.getState();
      store.setState({
        ariaLiveMessage: ariaLabelConfig["node.a11yDescription.ariaLiveMessage"]({
          direction: event.key.replace("Arrow", "").toLowerCase(),
          x: ~~internals.positionAbsolute.x,
          y: ~~internals.positionAbsolute.y
        })
      });
      moveSelectedNodes({
        direction: arrowKeyDiffs[event.key],
        factor: event.shiftKey ? 4 : 1
      });
    }
  };
  const onFocus = () => {
    if (disableKeyboardA11y || !nodeRef.current?.matches(":focus-visible")) {
      return;
    }
    const { transform: transform2, width, height, autoPanOnNodeFocus, setCenter } = store.getState();
    if (!autoPanOnNodeFocus) {
      return;
    }
    const withinViewport = getNodesInside(/* @__PURE__ */ new Map([[id2, node]]), { x: 0, y: 0, width, height }, transform2, true).length > 0;
    if (!withinViewport) {
      setCenter(node.position.x + nodeDimensions.width / 2, node.position.y + nodeDimensions.height / 2, {
        zoom: transform2[2]
      });
    }
  };
  return (0, import_jsx_runtime.jsx)("div", { className: cc([
    "react-flow__node",
    `react-flow__node-${nodeType}`,
    {
      // this is overwritable by passing `nopan` as a class name
      [noPanClassName]: isDraggable
    },
    node.className,
    {
      selected: node.selected,
      selectable: isSelectable,
      parent: isParent,
      draggable: isDraggable,
      dragging
    }
  ]), ref: nodeRef, style: {
    zIndex: internals.z,
    transform: `translate(${internals.positionAbsolute.x}px,${internals.positionAbsolute.y}px)`,
    pointerEvents: hasPointerEvents ? "all" : "none",
    visibility: hasDimensions ? "visible" : "hidden",
    ...node.style,
    ...inlineDimensions
  }, "data-id": id2, "data-testid": `rf__node-${id2}`, onMouseEnter: onMouseEnterHandler, onMouseMove: onMouseMoveHandler, onMouseLeave: onMouseLeaveHandler, onContextMenu: onContextMenuHandler, onClick: onSelectNodeHandler, onDoubleClick: onDoubleClickHandler, onKeyDown: isFocusable ? onKeyDown : void 0, tabIndex: isFocusable ? 0 : void 0, onFocus: isFocusable ? onFocus : void 0, role: node.ariaRole ?? (isFocusable ? "group" : void 0), "aria-roledescription": "node", "aria-describedby": disableKeyboardA11y ? void 0 : `${ARIA_NODE_DESC_KEY}-${rfId}`, "aria-label": node.ariaLabel, ...node.domAttributes, children: (0, import_jsx_runtime.jsx)(Provider, { value: id2, children: (0, import_jsx_runtime.jsx)(NodeComponent, { id: id2, data: node.data, type: nodeType, positionAbsoluteX: internals.positionAbsolute.x, positionAbsoluteY: internals.positionAbsolute.y, selected: node.selected ?? false, selectable: isSelectable, draggable: isDraggable, deletable: node.deletable ?? true, isConnectable, sourcePosition: node.sourcePosition, targetPosition: node.targetPosition, dragging, dragHandle: node.dragHandle, zIndex: internals.z, parentId: node.parentId, ...nodeDimensions }) }) });
}
var NodeWrapper$1 = (0, import_react2.memo)(NodeWrapper);
var selector$a = (s) => ({
  nodesConnectable: s.nodesConnectable,
  nodesFocusable: s.nodesFocusable,
  elementsSelectable: s.elementsSelectable,
  onError: s.onError
});
function NodeRendererComponent(props) {
  const { nodesConnectable, nodesFocusable, elementsSelectable, onError } = useStore(selector$a, shallow$1);
  const nodeIds = useVisibleNodeIds(props.onlyRenderVisibleElements);
  const resizeObserver = useResizeObserver();
  return (0, import_jsx_runtime.jsx)("div", { className: "react-flow__nodes", style: containerStyle, children: nodeIds.map((nodeId) => {
    return (
      /*
       * The split of responsibilities between NodeRenderer and
       * NodeComponentWrapper may appear weird. However, it’s designed to
       * minimize the cost of updates when individual nodes change.
       *
       * For example, when you’re dragging a single node, that node gets
       * updated multiple times per second. If `NodeRenderer` were to update
       * every time, it would have to re-run the `nodes.map()` loop every
       * time. This gets pricey with hundreds of nodes, especially if every
       * loop cycle does more than just rendering a JSX element!
       *
       * As a result of this choice, we took the following implementation
       * decisions:
       * - NodeRenderer subscribes *only* to node IDs – and therefore
       *   rerender *only* when visible nodes are added or removed.
       * - NodeRenderer performs all operations the result of which can be
       *   shared between nodes (such as creating the `ResizeObserver`
       *   instance, or subscribing to `selector`). This means extra prop
       *   drilling into `NodeComponentWrapper`, but it means we need to run
       *   these operations only once – instead of once per node.
       * - Any operations that you’d normally write inside `nodes.map` are
       *   moved into `NodeComponentWrapper`. This ensures they are
       *   memorized – so if `NodeRenderer` *has* to rerender, it only
       *   needs to regenerate the list of nodes, nothing else.
       */
      (0, import_jsx_runtime.jsx)(NodeWrapper$1, { id: nodeId, nodeTypes: props.nodeTypes, nodeExtent: props.nodeExtent, onClick: props.onNodeClick, onMouseEnter: props.onNodeMouseEnter, onMouseMove: props.onNodeMouseMove, onMouseLeave: props.onNodeMouseLeave, onContextMenu: props.onNodeContextMenu, onDoubleClick: props.onNodeDoubleClick, noDragClassName: props.noDragClassName, noPanClassName: props.noPanClassName, rfId: props.rfId, disableKeyboardA11y: props.disableKeyboardA11y, resizeObserver, nodesDraggable: props.nodesDraggable ?? true, nodesConnectable, nodesFocusable, elementsSelectable, nodeClickDistance: props.nodeClickDistance, onError }, nodeId)
    );
  }) });
}
NodeRendererComponent.displayName = "NodeRenderer";
var NodeRenderer = (0, import_react2.memo)(NodeRendererComponent);
function useVisibleEdgeIds(onlyRenderVisible) {
  const edgeIds = useStore((0, import_react2.useCallback)((s) => {
    if (!onlyRenderVisible) {
      return s.edges.map((edge) => edge.id);
    }
    const visibleEdgeIds = [];
    if (s.width && s.height) {
      for (const edge of s.edges) {
        const sourceNode = s.nodeLookup.get(edge.source);
        const targetNode = s.nodeLookup.get(edge.target);
        if (sourceNode && targetNode && isEdgeVisible({
          sourceNode,
          targetNode,
          width: s.width,
          height: s.height,
          transform: s.transform
        })) {
          visibleEdgeIds.push(edge.id);
        }
      }
    }
    return visibleEdgeIds;
  }, [onlyRenderVisible]), shallow$1);
  return edgeIds;
}
var ArrowSymbol = ({ color: color2 = "none", strokeWidth = 1 }) => {
  const style2 = {
    strokeWidth,
    ...color2 && { stroke: color2 }
  };
  return (0, import_jsx_runtime.jsx)("polyline", { className: "arrow", style: style2, strokeLinecap: "round", fill: "none", strokeLinejoin: "round", points: "-5,-4 0,0 -5,4" });
};
var ArrowClosedSymbol = ({ color: color2 = "none", strokeWidth = 1 }) => {
  const style2 = {
    strokeWidth,
    ...color2 && { stroke: color2, fill: color2 }
  };
  return (0, import_jsx_runtime.jsx)("polyline", { className: "arrowclosed", style: style2, strokeLinecap: "round", strokeLinejoin: "round", points: "-5,-4 0,0 -5,4 -5,-4" });
};
var MarkerSymbols = {
  [MarkerType.Arrow]: ArrowSymbol,
  [MarkerType.ArrowClosed]: ArrowClosedSymbol
};
function useMarkerSymbol(type) {
  const store = useStoreApi();
  const symbol = (0, import_react2.useMemo)(() => {
    const symbolExists = Object.prototype.hasOwnProperty.call(MarkerSymbols, type);
    if (!symbolExists) {
      store.getState().onError?.("009", errorMessages["error009"](type));
      return null;
    }
    return MarkerSymbols[type];
  }, [type]);
  return symbol;
}
var Marker = ({ id: id2, type, color: color2, width = 12.5, height = 12.5, markerUnits = "strokeWidth", strokeWidth, orient = "auto-start-reverse" }) => {
  const Symbol2 = useMarkerSymbol(type);
  if (!Symbol2) {
    return null;
  }
  return (0, import_jsx_runtime.jsx)("marker", { className: "react-flow__arrowhead", id: id2, markerWidth: `${width}`, markerHeight: `${height}`, viewBox: "-10 -10 20 20", markerUnits, orient, refX: "0", refY: "0", children: (0, import_jsx_runtime.jsx)(Symbol2, { color: color2, strokeWidth }) });
};
var MarkerDefinitions = ({ defaultColor, rfId }) => {
  const edges = useStore((s) => s.edges);
  const defaultEdgeOptions = useStore((s) => s.defaultEdgeOptions);
  const markers = (0, import_react2.useMemo)(() => {
    const markers2 = createMarkerIds(edges, {
      id: rfId,
      defaultColor,
      defaultMarkerStart: defaultEdgeOptions?.markerStart,
      defaultMarkerEnd: defaultEdgeOptions?.markerEnd
    });
    return markers2;
  }, [edges, defaultEdgeOptions, rfId, defaultColor]);
  if (!markers.length) {
    return null;
  }
  return (0, import_jsx_runtime.jsx)("svg", { className: "react-flow__marker", "aria-hidden": "true", children: (0, import_jsx_runtime.jsx)("defs", { children: markers.map((marker) => (0, import_jsx_runtime.jsx)(Marker, { id: marker.id, type: marker.type, color: marker.color, width: marker.width, height: marker.height, markerUnits: marker.markerUnits, strokeWidth: marker.strokeWidth, orient: marker.orient }, marker.id)) }) });
};
MarkerDefinitions.displayName = "MarkerDefinitions";
var MarkerDefinitions$1 = (0, import_react2.memo)(MarkerDefinitions);
function EdgeTextComponent({ x, y, label: label2, labelStyle, labelShowBg = true, labelBgStyle, labelBgPadding = [2, 4], labelBgBorderRadius = 2, children: children2, className, ...rest }) {
  const [edgeTextBbox, setEdgeTextBbox] = (0, import_react2.useState)({ x: 1, y: 0, width: 0, height: 0 });
  const edgeTextClasses = cc(["react-flow__edge-textwrapper", className]);
  const edgeTextRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    if (edgeTextRef.current) {
      const textBbox = edgeTextRef.current.getBBox();
      setEdgeTextBbox({
        x: textBbox.x,
        y: textBbox.y,
        width: textBbox.width,
        height: textBbox.height
      });
    }
  }, [label2]);
  if (!label2) {
    return null;
  }
  return (0, import_jsx_runtime.jsxs)("g", { transform: `translate(${x - edgeTextBbox.width / 2} ${y - edgeTextBbox.height / 2})`, className: edgeTextClasses, visibility: edgeTextBbox.width ? "visible" : "hidden", ...rest, children: [labelShowBg && (0, import_jsx_runtime.jsx)("rect", { width: edgeTextBbox.width + 2 * labelBgPadding[0], x: -labelBgPadding[0], y: -labelBgPadding[1], height: edgeTextBbox.height + 2 * labelBgPadding[1], className: "react-flow__edge-textbg", style: labelBgStyle, rx: labelBgBorderRadius, ry: labelBgBorderRadius }), (0, import_jsx_runtime.jsx)("text", { className: "react-flow__edge-text", y: edgeTextBbox.height / 2, dy: "0.3em", ref: edgeTextRef, style: labelStyle, children: label2 }), children2] });
}
EdgeTextComponent.displayName = "EdgeText";
var EdgeText = (0, import_react2.memo)(EdgeTextComponent);
function BaseEdge({ path, labelX, labelY, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, interactionWidth = 20, ...props }) {
  return (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [(0, import_jsx_runtime.jsx)("path", { ...props, d: path, fill: "none", className: cc(["react-flow__edge-path", props.className]) }), interactionWidth ? (0, import_jsx_runtime.jsx)("path", { d: path, fill: "none", strokeOpacity: 0, strokeWidth: interactionWidth, className: "react-flow__edge-interaction" }) : null, label2 && isNumeric(labelX) && isNumeric(labelY) ? (0, import_jsx_runtime.jsx)(EdgeText, { x: labelX, y: labelY, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius }) : null] });
}
function getControl({ pos, x1, y1, x2, y2 }) {
  if (pos === Position.Left || pos === Position.Right) {
    return [0.5 * (x1 + x2), y1];
  }
  return [x1, 0.5 * (y1 + y2)];
}
function getSimpleBezierPath({ sourceX, sourceY, sourcePosition = Position.Bottom, targetX, targetY, targetPosition = Position.Top }) {
  const [sourceControlX, sourceControlY] = getControl({
    pos: sourcePosition,
    x1: sourceX,
    y1: sourceY,
    x2: targetX,
    y2: targetY
  });
  const [targetControlX, targetControlY] = getControl({
    pos: targetPosition,
    x1: targetX,
    y1: targetY,
    x2: sourceX,
    y2: sourceY
  });
  const [labelX, labelY, offsetX, offsetY] = getBezierEdgeCenter({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourceControlX,
    sourceControlY,
    targetControlX,
    targetControlY
  });
  return [
    `M${sourceX},${sourceY} C${sourceControlX},${sourceControlY} ${targetControlX},${targetControlY} ${targetX},${targetY}`,
    labelX,
    labelY,
    offsetX,
    offsetY
  ];
}
function createSimpleBezierEdge(params) {
  return (0, import_react2.memo)(({ id: id2, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style: style2, markerEnd, markerStart, interactionWidth }) => {
    const [path, labelX, labelY] = getSimpleBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition
    });
    const _id = params.isInternal ? void 0 : id2;
    return (0, import_jsx_runtime.jsx)(BaseEdge, { id: _id, path, labelX, labelY, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style: style2, markerEnd, markerStart, interactionWidth });
  });
}
var SimpleBezierEdge = createSimpleBezierEdge({ isInternal: false });
var SimpleBezierEdgeInternal = createSimpleBezierEdge({ isInternal: true });
SimpleBezierEdge.displayName = "SimpleBezierEdge";
SimpleBezierEdgeInternal.displayName = "SimpleBezierEdgeInternal";
function createSmoothStepEdge(params) {
  return (0, import_react2.memo)(({ id: id2, sourceX, sourceY, targetX, targetY, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style: style2, sourcePosition = Position.Bottom, targetPosition = Position.Top, markerEnd, markerStart, pathOptions, interactionWidth }) => {
    const [path, labelX, labelY] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: pathOptions?.borderRadius,
      offset: pathOptions?.offset,
      stepPosition: pathOptions?.stepPosition
    });
    const _id = params.isInternal ? void 0 : id2;
    return (0, import_jsx_runtime.jsx)(BaseEdge, { id: _id, path, labelX, labelY, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style: style2, markerEnd, markerStart, interactionWidth });
  });
}
var SmoothStepEdge = createSmoothStepEdge({ isInternal: false });
var SmoothStepEdgeInternal = createSmoothStepEdge({ isInternal: true });
SmoothStepEdge.displayName = "SmoothStepEdge";
SmoothStepEdgeInternal.displayName = "SmoothStepEdgeInternal";
function createStepEdge(params) {
  return (0, import_react2.memo)(({ id: id2, ...props }) => {
    const _id = params.isInternal ? void 0 : id2;
    return (0, import_jsx_runtime.jsx)(SmoothStepEdge, { ...props, id: _id, pathOptions: (0, import_react2.useMemo)(() => ({ borderRadius: 0, offset: props.pathOptions?.offset }), [props.pathOptions?.offset]) });
  });
}
var StepEdge = createStepEdge({ isInternal: false });
var StepEdgeInternal = createStepEdge({ isInternal: true });
StepEdge.displayName = "StepEdge";
StepEdgeInternal.displayName = "StepEdgeInternal";
function createStraightEdge(params) {
  return (0, import_react2.memo)(({ id: id2, sourceX, sourceY, targetX, targetY, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style: style2, markerEnd, markerStart, interactionWidth }) => {
    const [path, labelX, labelY] = getStraightPath({ sourceX, sourceY, targetX, targetY });
    const _id = params.isInternal ? void 0 : id2;
    return (0, import_jsx_runtime.jsx)(BaseEdge, { id: _id, path, labelX, labelY, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style: style2, markerEnd, markerStart, interactionWidth });
  });
}
var StraightEdge = createStraightEdge({ isInternal: false });
var StraightEdgeInternal = createStraightEdge({ isInternal: true });
StraightEdge.displayName = "StraightEdge";
StraightEdgeInternal.displayName = "StraightEdgeInternal";
function createBezierEdge(params) {
  return (0, import_react2.memo)(({ id: id2, sourceX, sourceY, targetX, targetY, sourcePosition = Position.Bottom, targetPosition = Position.Top, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style: style2, markerEnd, markerStart, pathOptions, interactionWidth }) => {
    const [path, labelX, labelY] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      curvature: pathOptions?.curvature
    });
    const _id = params.isInternal ? void 0 : id2;
    return (0, import_jsx_runtime.jsx)(BaseEdge, { id: _id, path, labelX, labelY, label: label2, labelStyle, labelShowBg, labelBgStyle, labelBgPadding, labelBgBorderRadius, style: style2, markerEnd, markerStart, interactionWidth });
  });
}
var BezierEdge = createBezierEdge({ isInternal: false });
var BezierEdgeInternal = createBezierEdge({ isInternal: true });
BezierEdge.displayName = "BezierEdge";
BezierEdgeInternal.displayName = "BezierEdgeInternal";
var builtinEdgeTypes = {
  default: BezierEdgeInternal,
  straight: StraightEdgeInternal,
  step: StepEdgeInternal,
  smoothstep: SmoothStepEdgeInternal,
  simplebezier: SimpleBezierEdgeInternal
};
var nullPosition = {
  sourceX: null,
  sourceY: null,
  targetX: null,
  targetY: null,
  sourcePosition: null,
  targetPosition: null,
  zIndex: void 0
};
var shiftX = (x, shift, position) => {
  if (position === Position.Left)
    return x - shift;
  if (position === Position.Right)
    return x + shift;
  return x;
};
var shiftY = (y, shift, position) => {
  if (position === Position.Top)
    return y - shift;
  if (position === Position.Bottom)
    return y + shift;
  return y;
};
var EdgeUpdaterClassName = "react-flow__edgeupdater";
function EdgeAnchor({ position, centerX, centerY, radius = 10, onMouseDown, onMouseEnter, onMouseOut, type }) {
  return (0, import_jsx_runtime.jsx)("circle", { onMouseDown, onMouseEnter, onMouseOut, className: cc([EdgeUpdaterClassName, `${EdgeUpdaterClassName}-${type}`]), cx: shiftX(centerX, radius, position), cy: shiftY(centerY, radius, position), r: radius, stroke: "transparent", fill: "transparent" });
}
function EdgeUpdateAnchors({ isReconnectable, reconnectRadius, edge, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, onReconnect, onReconnectStart, onReconnectEnd, setReconnecting, setUpdateHover }) {
  const store = useStoreApi();
  const handleEdgeUpdater = (event, oppositeHandle) => {
    if (event.button !== 0) {
      return;
    }
    const { autoPanOnConnect, domNode, connectionMode, connectionRadius, lib, onConnectStart, cancelConnection, nodeLookup, rfId: flowId, panBy: panBy2, updateConnection } = store.getState();
    const isTarget = oppositeHandle.type === "target";
    const _onReconnectEnd = (evt, connectionState) => {
      setReconnecting(false);
      onReconnectEnd?.(evt, edge, oppositeHandle.type, connectionState);
    };
    const onConnectEdge = (connection) => onReconnect?.(edge, connection);
    const _onConnectStart = (_event, params) => {
      setReconnecting(true);
      onReconnectStart?.(event, edge, oppositeHandle.type);
      onConnectStart?.(_event, params);
    };
    XYHandle.onPointerDown(event.nativeEvent, {
      autoPanOnConnect,
      connectionMode,
      connectionRadius,
      domNode,
      handleId: oppositeHandle.id,
      nodeId: oppositeHandle.nodeId,
      nodeLookup,
      isTarget,
      edgeUpdaterType: oppositeHandle.type,
      lib,
      flowId,
      cancelConnection,
      panBy: panBy2,
      isValidConnection: (...args) => store.getState().isValidConnection?.(...args) ?? true,
      onConnect: onConnectEdge,
      onConnectStart: _onConnectStart,
      onConnectEnd: (...args) => store.getState().onConnectEnd?.(...args),
      onReconnectEnd: _onReconnectEnd,
      updateConnection,
      getTransform: () => store.getState().transform,
      getFromHandle: () => store.getState().connection.fromHandle,
      dragThreshold: store.getState().connectionDragThreshold,
      handleDomNode: event.currentTarget
    });
  };
  const onReconnectSourceMouseDown = (event) => handleEdgeUpdater(event, { nodeId: edge.target, id: edge.targetHandle ?? null, type: "target" });
  const onReconnectTargetMouseDown = (event) => handleEdgeUpdater(event, { nodeId: edge.source, id: edge.sourceHandle ?? null, type: "source" });
  const onReconnectMouseEnter = () => setUpdateHover(true);
  const onReconnectMouseOut = () => setUpdateHover(false);
  return (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [(isReconnectable === true || isReconnectable === "source") && (0, import_jsx_runtime.jsx)(EdgeAnchor, { position: sourcePosition, centerX: sourceX, centerY: sourceY, radius: reconnectRadius, onMouseDown: onReconnectSourceMouseDown, onMouseEnter: onReconnectMouseEnter, onMouseOut: onReconnectMouseOut, type: "source" }), (isReconnectable === true || isReconnectable === "target") && (0, import_jsx_runtime.jsx)(EdgeAnchor, { position: targetPosition, centerX: targetX, centerY: targetY, radius: reconnectRadius, onMouseDown: onReconnectTargetMouseDown, onMouseEnter: onReconnectMouseEnter, onMouseOut: onReconnectMouseOut, type: "target" })] });
}
function EdgeWrapper({ id: id2, edgesFocusable, edgesReconnectable, elementsSelectable, onClick, onDoubleClick, onContextMenu, onMouseEnter, onMouseMove, onMouseLeave, reconnectRadius, onReconnect, onReconnectStart, onReconnectEnd, rfId, edgeTypes, noPanClassName, onError, disableKeyboardA11y }) {
  let edge = useStore((s) => s.edgeLookup.get(id2));
  const defaultEdgeOptions = useStore((s) => s.defaultEdgeOptions);
  edge = defaultEdgeOptions ? { ...defaultEdgeOptions, ...edge } : edge;
  let edgeType = edge.type || "default";
  let EdgeComponent = edgeTypes?.[edgeType] || builtinEdgeTypes[edgeType];
  if (EdgeComponent === void 0) {
    onError?.("011", errorMessages["error011"](edgeType));
    edgeType = "default";
    EdgeComponent = edgeTypes?.["default"] || builtinEdgeTypes.default;
  }
  const isFocusable = !!(edge.focusable || edgesFocusable && typeof edge.focusable === "undefined");
  const isReconnectable = typeof onReconnect !== "undefined" && (edge.reconnectable || edgesReconnectable && typeof edge.reconnectable === "undefined");
  const isSelectable = !!(edge.selectable || elementsSelectable && typeof edge.selectable === "undefined");
  const edgeRef = (0, import_react2.useRef)(null);
  const [updateHover, setUpdateHover] = (0, import_react2.useState)(false);
  const [reconnecting, setReconnecting] = (0, import_react2.useState)(false);
  const store = useStoreApi();
  const { zIndex = edge.zIndex, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition } = useStore((0, import_react2.useCallback)((store2) => {
    const sourceNode = store2.nodeLookup.get(edge.source);
    const targetNode = store2.nodeLookup.get(edge.target);
    if (!sourceNode || !targetNode) {
      return nullPosition;
    }
    const edgePosition = getEdgePosition({
      id: id2,
      sourceNode,
      targetNode,
      sourceHandle: edge.sourceHandle || null,
      targetHandle: edge.targetHandle || null,
      connectionMode: store2.connectionMode,
      onError
    });
    const zIndex2 = getElevatedEdgeZIndex({
      selected: edge.selected,
      zIndex: edge.zIndex,
      sourceNode,
      targetNode,
      elevateOnSelect: store2.elevateEdgesOnSelect,
      zIndexMode: store2.zIndexMode
    });
    return {
      ...edgePosition || nullPosition,
      zIndex: zIndex2
    };
  }, [edge.source, edge.target, edge.sourceHandle, edge.targetHandle, edge.selected, edge.zIndex, onError]), shallow$1);
  const markerStartUrl = (0, import_react2.useMemo)(() => edge.markerStart ? `url('#${getMarkerId(edge.markerStart, rfId)}')` : void 0, [edge.markerStart, rfId]);
  const markerEndUrl = (0, import_react2.useMemo)(() => edge.markerEnd ? `url('#${getMarkerId(edge.markerEnd, rfId)}')` : void 0, [edge.markerEnd, rfId]);
  if (edge.hidden || sourceX === null || sourceY === null || targetX === null || targetY === null) {
    return null;
  }
  const onEdgeClick = (event) => {
    const { addSelectedEdges, unselectNodesAndEdges, multiSelectionActive } = store.getState();
    if (isSelectable) {
      store.setState({ nodesSelectionActive: false });
      if (edge.selected && multiSelectionActive) {
        unselectNodesAndEdges({ nodes: [], edges: [edge] });
        edgeRef.current?.blur();
      } else {
        addSelectedEdges([id2]);
      }
    }
    if (onClick) {
      onClick(event, edge);
    }
  };
  const onEdgeDoubleClick = onDoubleClick ? (event) => {
    onDoubleClick(event, { ...edge });
  } : void 0;
  const onEdgeContextMenu = onContextMenu ? (event) => {
    onContextMenu(event, { ...edge });
  } : void 0;
  const onEdgeMouseEnter = onMouseEnter ? (event) => {
    onMouseEnter(event, { ...edge });
  } : void 0;
  const onEdgeMouseMove = onMouseMove ? (event) => {
    onMouseMove(event, { ...edge });
  } : void 0;
  const onEdgeMouseLeave = onMouseLeave ? (event) => {
    onMouseLeave(event, { ...edge });
  } : void 0;
  const onKeyDown = (event) => {
    if (!disableKeyboardA11y && elementSelectionKeys.includes(event.key) && isSelectable) {
      const { unselectNodesAndEdges, addSelectedEdges } = store.getState();
      const unselect = event.key === "Escape";
      if (unselect) {
        edgeRef.current?.blur();
        unselectNodesAndEdges({ edges: [edge] });
      } else {
        addSelectedEdges([id2]);
      }
    }
  };
  return (0, import_jsx_runtime.jsx)("svg", { style: { zIndex }, children: (0, import_jsx_runtime.jsxs)("g", { className: cc([
    "react-flow__edge",
    `react-flow__edge-${edgeType}`,
    edge.className,
    noPanClassName,
    {
      selected: edge.selected,
      animated: edge.animated,
      inactive: !isSelectable && !onClick,
      updating: updateHover,
      selectable: isSelectable
    }
  ]), onClick: onEdgeClick, onDoubleClick: onEdgeDoubleClick, onContextMenu: onEdgeContextMenu, onMouseEnter: onEdgeMouseEnter, onMouseMove: onEdgeMouseMove, onMouseLeave: onEdgeMouseLeave, onKeyDown: isFocusable ? onKeyDown : void 0, tabIndex: isFocusable ? 0 : void 0, role: edge.ariaRole ?? (isFocusable ? "group" : "img"), "aria-roledescription": "edge", "data-id": id2, "data-testid": `rf__edge-${id2}`, "aria-label": edge.ariaLabel === null ? void 0 : edge.ariaLabel || `Edge from ${edge.source} to ${edge.target}`, "aria-describedby": isFocusable ? `${ARIA_EDGE_DESC_KEY}-${rfId}` : void 0, ref: edgeRef, ...edge.domAttributes, children: [!reconnecting && (0, import_jsx_runtime.jsx)(EdgeComponent, { id: id2, source: edge.source, target: edge.target, type: edge.type, selected: edge.selected, animated: edge.animated, selectable: isSelectable, deletable: edge.deletable ?? true, label: edge.label, labelStyle: edge.labelStyle, labelShowBg: edge.labelShowBg, labelBgStyle: edge.labelBgStyle, labelBgPadding: edge.labelBgPadding, labelBgBorderRadius: edge.labelBgBorderRadius, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data: edge.data, style: edge.style, sourceHandleId: edge.sourceHandle, targetHandleId: edge.targetHandle, markerStart: markerStartUrl, markerEnd: markerEndUrl, pathOptions: "pathOptions" in edge ? edge.pathOptions : void 0, interactionWidth: edge.interactionWidth }), isReconnectable && (0, import_jsx_runtime.jsx)(EdgeUpdateAnchors, { edge, isReconnectable, reconnectRadius, onReconnect, onReconnectStart, onReconnectEnd, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, setUpdateHover, setReconnecting })] }) });
}
var EdgeWrapper$1 = (0, import_react2.memo)(EdgeWrapper);
var selector$9 = (s) => ({
  edgesFocusable: s.edgesFocusable,
  edgesReconnectable: s.edgesReconnectable,
  elementsSelectable: s.elementsSelectable,
  connectionMode: s.connectionMode,
  onError: s.onError
});
function EdgeRendererComponent({ defaultMarkerColor, onlyRenderVisibleElements, rfId, edgeTypes, noPanClassName, onReconnect, onEdgeContextMenu, onEdgeMouseEnter, onEdgeMouseMove, onEdgeMouseLeave, onEdgeClick, reconnectRadius, onEdgeDoubleClick, onReconnectStart, onReconnectEnd, disableKeyboardA11y }) {
  const { edgesFocusable, edgesReconnectable, elementsSelectable, onError } = useStore(selector$9, shallow$1);
  const edgeIds = useVisibleEdgeIds(onlyRenderVisibleElements);
  return (0, import_jsx_runtime.jsxs)("div", { className: "react-flow__edges", children: [(0, import_jsx_runtime.jsx)(MarkerDefinitions$1, { defaultColor: defaultMarkerColor, rfId }), edgeIds.map((id2) => {
    return (0, import_jsx_runtime.jsx)(EdgeWrapper$1, { id: id2, edgesFocusable, edgesReconnectable, elementsSelectable, noPanClassName, onReconnect, onContextMenu: onEdgeContextMenu, onMouseEnter: onEdgeMouseEnter, onMouseMove: onEdgeMouseMove, onMouseLeave: onEdgeMouseLeave, onClick: onEdgeClick, reconnectRadius, onDoubleClick: onEdgeDoubleClick, onReconnectStart, onReconnectEnd, rfId, onError, edgeTypes, disableKeyboardA11y }, id2);
  })] });
}
EdgeRendererComponent.displayName = "EdgeRenderer";
var EdgeRenderer = (0, import_react2.memo)(EdgeRendererComponent);
var toTransformString = (transform2) => `translate(${transform2[0]}px,${transform2[1]}px) scale(${transform2[2]})`;
function Viewport({ children: children2 }) {
  const store = useStoreApi();
  const viewportRef = (0, import_react2.useRef)(null);
  const [initialTransform] = (0, import_react2.useState)(() => store.getState().transform);
  useIsomorphicLayoutEffect(() => {
    let prevTransform = null;
    const applyTransform = () => {
      const transform2 = store.getState().transform;
      if (prevTransform && transform2[0] === prevTransform[0] && transform2[1] === prevTransform[1] && transform2[2] === prevTransform[2]) {
        return;
      }
      prevTransform = transform2;
      if (viewportRef.current) {
        viewportRef.current.style.transform = toTransformString(transform2);
      }
    };
    applyTransform();
    return store.subscribe(applyTransform);
  }, [store]);
  return (0, import_jsx_runtime.jsx)("div", { ref: viewportRef, className: "react-flow__viewport xyflow__viewport react-flow__container", style: { transform: toTransformString(initialTransform) }, children: children2 });
}
function useOnInitHandler(onInit) {
  const rfInstance = useReactFlow();
  const isInitialized = (0, import_react2.useRef)(false);
  (0, import_react2.useEffect)(() => {
    if (!isInitialized.current && rfInstance.viewportInitialized && onInit) {
      setTimeout(() => onInit(rfInstance), 1);
      isInitialized.current = true;
    }
  }, [onInit, rfInstance.viewportInitialized]);
}
var selector$8 = (state) => state.panZoom?.syncViewport;
function useViewportSync(viewport) {
  const syncViewport = useStore(selector$8);
  const store = useStoreApi();
  (0, import_react2.useEffect)(() => {
    if (viewport) {
      syncViewport?.(viewport);
      store.setState({ transform: [viewport.x, viewport.y, viewport.zoom] });
    }
  }, [viewport, syncViewport]);
  return null;
}
function storeSelector$1(s) {
  return s.connection.inProgress ? { ...s.connection, to: pointToRendererPoint(s.connection.to, s.transform) } : { ...s.connection };
}
function getSelector(connectionSelector) {
  if (connectionSelector) {
    const combinedSelector = (s) => {
      const connection = storeSelector$1(s);
      return connectionSelector(connection);
    };
    return combinedSelector;
  }
  return storeSelector$1;
}
function useConnection(connectionSelector) {
  const combinedSelector = getSelector(connectionSelector);
  return useStore(combinedSelector, shallow$1);
}
var selector$7 = (s) => ({
  nodesConnectable: s.nodesConnectable,
  isValid: s.connection.isValid,
  inProgress: s.connection.inProgress,
  width: s.width,
  height: s.height
});
function ConnectionLineWrapper({ containerStyle: containerStyle2, style: style2, type, component }) {
  const { nodesConnectable, width, height, isValid, inProgress } = useStore(selector$7, shallow$1);
  const renderConnection = !!(width && nodesConnectable && inProgress);
  if (!renderConnection) {
    return null;
  }
  return (0, import_jsx_runtime.jsx)("svg", { style: containerStyle2, width, height, className: "react-flow__connectionline react-flow__container", children: (0, import_jsx_runtime.jsx)("g", { className: cc(["react-flow__connection", getConnectionStatus(isValid)]), children: (0, import_jsx_runtime.jsx)(ConnectionLine, { style: style2, type, CustomComponent: component, isValid }) }) });
}
var ConnectionLine = ({ style: style2, type = ConnectionLineType.Bezier, CustomComponent, isValid }) => {
  const { inProgress, from, fromNode, fromHandle, fromPosition, to, toNode, toHandle, toPosition, pointer: pointer2 } = useConnection();
  if (!inProgress) {
    return;
  }
  if (CustomComponent) {
    return (0, import_jsx_runtime.jsx)(CustomComponent, { connectionLineType: type, connectionLineStyle: style2, fromNode, fromHandle, fromX: from.x, fromY: from.y, toX: to.x, toY: to.y, fromPosition, toPosition, connectionStatus: getConnectionStatus(isValid), toNode, toHandle, pointer: pointer2 });
  }
  let path = "";
  const pathParams = {
    sourceX: from.x,
    sourceY: from.y,
    sourcePosition: fromPosition,
    targetX: to.x,
    targetY: to.y,
    targetPosition: toPosition
  };
  switch (type) {
    case ConnectionLineType.Bezier:
      [path] = getBezierPath(pathParams);
      break;
    case ConnectionLineType.SimpleBezier:
      [path] = getSimpleBezierPath(pathParams);
      break;
    case ConnectionLineType.Step:
      [path] = getSmoothStepPath({
        ...pathParams,
        borderRadius: 0
      });
      break;
    case ConnectionLineType.SmoothStep:
      [path] = getSmoothStepPath(pathParams);
      break;
    default:
      [path] = getStraightPath(pathParams);
  }
  return (0, import_jsx_runtime.jsx)("path", { d: path, fill: "none", className: "react-flow__connection-path", style: style2 });
};
ConnectionLine.displayName = "ConnectionLine";
var emptyTypes = {};
function useNodeOrEdgeTypesWarning(nodeOrEdgeTypes = emptyTypes) {
  const typesRef = (0, import_react2.useRef)(nodeOrEdgeTypes);
  const store = useStoreApi();
  (0, import_react2.useEffect)(() => {
    if (true) {
      const usedKeys = /* @__PURE__ */ new Set([...Object.keys(typesRef.current), ...Object.keys(nodeOrEdgeTypes)]);
      for (const key of usedKeys) {
        if (typesRef.current[key] !== nodeOrEdgeTypes[key]) {
          store.getState().onError?.("002", errorMessages["error002"]());
          break;
        }
      }
      typesRef.current = nodeOrEdgeTypes;
    }
  }, [nodeOrEdgeTypes]);
}
function useStylesLoadedWarning() {
  const store = useStoreApi();
  const checked = (0, import_react2.useRef)(false);
  (0, import_react2.useEffect)(() => {
    if (true) {
      if (!checked.current) {
        const pane = document.querySelector(".react-flow__pane");
        if (pane && !(window.getComputedStyle(pane).zIndex === "1")) {
          store.getState().onError?.("013", errorMessages["error013"]("react"));
        }
        checked.current = true;
      }
    }
  }, []);
}
function GraphViewComponent({ nodeTypes, edgeTypes, onInit, onNodeClick, onEdgeClick, onNodeDoubleClick, onEdgeDoubleClick, onNodeMouseEnter, onNodeMouseMove, onNodeMouseLeave, onNodeContextMenu, onSelectionContextMenu, onSelectionStart, onSelectionEnd, connectionLineType, connectionLineStyle, connectionLineComponent, connectionLineContainerStyle, selectionKeyCode, selectionOnDrag, selectionMode, multiSelectionKeyCode, panActivationKeyCode, zoomActivationKeyCode, deleteKeyCode, onlyRenderVisibleElements, elementsSelectable, defaultViewport: defaultViewport2, translateExtent, minZoom, maxZoom, preventScrolling, defaultMarkerColor, zoomOnScroll, zoomOnPinch, panOnScroll, panOnScrollSpeed, panOnScrollMode, zoomOnDoubleClick, panOnDrag, autoPanOnSelection, onPaneClick, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, onPaneScroll, onPaneContextMenu, paneClickDistance, nodeClickDistance, onEdgeContextMenu, onEdgeMouseEnter, onEdgeMouseMove, onEdgeMouseLeave, reconnectRadius, onReconnect, onReconnectStart, onReconnectEnd, noDragClassName, noWheelClassName, noPanClassName, disableKeyboardA11y, nodeExtent, rfId, viewport, onViewportChange, nodesDraggable }) {
  useNodeOrEdgeTypesWarning(nodeTypes);
  useNodeOrEdgeTypesWarning(edgeTypes);
  useStylesLoadedWarning();
  useOnInitHandler(onInit);
  useViewportSync(viewport);
  return (0, import_jsx_runtime.jsx)(FlowRenderer, { onPaneClick, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, onPaneContextMenu, onPaneScroll, paneClickDistance, deleteKeyCode, selectionKeyCode, selectionOnDrag, selectionMode, onSelectionStart, onSelectionEnd, multiSelectionKeyCode, panActivationKeyCode, zoomActivationKeyCode, elementsSelectable, zoomOnScroll, zoomOnPinch, zoomOnDoubleClick, panOnScroll, panOnScrollSpeed, panOnScrollMode, panOnDrag, autoPanOnSelection, defaultViewport: defaultViewport2, translateExtent, minZoom, maxZoom, onSelectionContextMenu, preventScrolling, noDragClassName, noWheelClassName, noPanClassName, disableKeyboardA11y, onViewportChange, isControlledViewport: !!viewport, children: (0, import_jsx_runtime.jsxs)(Viewport, { children: [(0, import_jsx_runtime.jsx)(EdgeRenderer, { edgeTypes, onEdgeClick, onEdgeDoubleClick, onReconnect, onReconnectStart, onReconnectEnd, onlyRenderVisibleElements, onEdgeContextMenu, onEdgeMouseEnter, onEdgeMouseMove, onEdgeMouseLeave, reconnectRadius, defaultMarkerColor, noPanClassName, disableKeyboardA11y, rfId }), (0, import_jsx_runtime.jsx)(ConnectionLineWrapper, { style: connectionLineStyle, type: connectionLineType, component: connectionLineComponent, containerStyle: connectionLineContainerStyle }), (0, import_jsx_runtime.jsx)("div", { className: "react-flow__edgelabel-renderer" }), (0, import_jsx_runtime.jsx)(NodeRenderer, { nodeTypes, onNodeClick, onNodeDoubleClick, onNodeMouseEnter, onNodeMouseMove, onNodeMouseLeave, onNodeContextMenu, nodeClickDistance, onlyRenderVisibleElements, noPanClassName, noDragClassName, disableKeyboardA11y, nodeExtent, rfId, nodesDraggable }), (0, import_jsx_runtime.jsx)("div", { className: "react-flow__viewport-portal" })] }) });
}
GraphViewComponent.displayName = "GraphView";
var GraphView = (0, import_react2.memo)(GraphViewComponent);
var devWarn = createDevWarn("React Flow", "https://reactflow.dev/");
var getInitialState = ({ nodes, edges, defaultNodes, defaultEdges, width, height, fitView, fitViewOptions, minZoom = 0.5, maxZoom = 2, nodeOrigin, nodeExtent, zIndexMode = "basic" } = {}) => {
  const nodeLookup = /* @__PURE__ */ new Map();
  const parentLookup = /* @__PURE__ */ new Map();
  const connectionLookup = /* @__PURE__ */ new Map();
  const edgeLookup = /* @__PURE__ */ new Map();
  const storeEdges = defaultEdges ?? edges ?? [];
  const storeNodes = defaultNodes ?? nodes ?? [];
  const storeNodeOrigin = nodeOrigin ?? [0, 0];
  const storeNodeExtent = nodeExtent ?? infiniteExtent;
  updateConnectionLookup(connectionLookup, edgeLookup, storeEdges);
  const { nodesInitialized } = adoptUserNodes(storeNodes, nodeLookup, parentLookup, {
    nodeOrigin: storeNodeOrigin,
    nodeExtent: storeNodeExtent,
    zIndexMode
  });
  let transform2 = [0, 0, 1];
  if (fitView && width && height) {
    const bounds = getInternalNodesBounds(nodeLookup, {
      filter: (node) => !!((node.width || node.initialWidth) && (node.height || node.initialHeight))
    });
    const { x, y, zoom: zoom3 } = getViewportForBounds(bounds, width, height, minZoom, maxZoom, fitViewOptions?.padding ?? 0.1);
    transform2 = [x, y, zoom3];
  }
  return {
    rfId: "1",
    width: width ?? 0,
    height: height ?? 0,
    transform: transform2,
    nodes: storeNodes,
    nodesInitialized,
    nodeLookup,
    parentLookup,
    edges: storeEdges,
    edgeLookup,
    connectionLookup,
    onNodesChange: null,
    onEdgesChange: null,
    hasDefaultNodes: defaultNodes !== void 0,
    hasDefaultEdges: defaultEdges !== void 0,
    panZoom: null,
    minZoom,
    maxZoom,
    translateExtent: infiniteExtent,
    nodeExtent: storeNodeExtent,
    nodesSelectionActive: false,
    userSelectionActive: false,
    userSelectionRect: null,
    connectionMode: ConnectionMode.Strict,
    domNode: null,
    paneDragging: false,
    noPanClassName: "nopan",
    nodeOrigin: storeNodeOrigin,
    nodeDragThreshold: 1,
    connectionDragThreshold: 1,
    snapGrid: [15, 15],
    snapToGrid: false,
    nodesDraggable: true,
    nodesConnectable: true,
    nodesFocusable: true,
    edgesFocusable: true,
    edgesReconnectable: true,
    elementsSelectable: true,
    elevateNodesOnSelect: true,
    elevateEdgesOnSelect: true,
    selectNodesOnDrag: true,
    multiSelectionActive: false,
    fitViewQueued: fitView ?? false,
    fitViewOptions,
    fitViewResolver: null,
    connection: { ...initialConnection },
    connectionClickStartHandle: null,
    connectOnClick: true,
    ariaLiveMessage: "",
    autoPanOnConnect: true,
    autoPanOnNodeDrag: true,
    autoPanOnNodeFocus: true,
    autoPanSpeed: 15,
    connectionRadius: 20,
    onError: devWarn,
    isValidConnection: void 0,
    onSelectionChangeHandlers: [],
    lib: "react",
    debug: false,
    ariaLabelConfig: defaultAriaLabelConfig,
    zIndexMode,
    defaultEdgeOptions: void 0,
    onNodesChangeMiddlewareMap: /* @__PURE__ */ new Map(),
    onEdgesChangeMiddlewareMap: /* @__PURE__ */ new Map(),
    onNodesDelete: void 0,
    onEdgesDelete: void 0,
    onDelete: void 0,
    onBeforeDelete: void 0,
    onViewportChangeStart: void 0,
    onViewportChange: void 0,
    onViewportChangeEnd: void 0,
    onNodeDragStart: void 0,
    onNodeDrag: void 0,
    onNodeDragStop: void 0,
    onSelectionDragStart: void 0,
    onSelectionDrag: void 0,
    onSelectionDragStop: void 0,
    onMoveStart: void 0,
    onMove: void 0,
    onMoveEnd: void 0,
    onConnect: void 0,
    onConnectStart: void 0,
    onConnectEnd: void 0,
    onClickConnectStart: void 0,
    onClickConnectEnd: void 0
  };
};
var createStore2 = ({ nodes, edges, defaultNodes, defaultEdges, width, height, fitView, fitViewOptions, minZoom, maxZoom, nodeOrigin, nodeExtent, zIndexMode }) => createWithEqualityFn((set3, get3) => {
  async function resolveFitView() {
    const { nodeLookup, panZoom, fitViewOptions: fitViewOptions2, fitViewResolver, width: width2, height: height2, minZoom: minZoom2, maxZoom: maxZoom2 } = get3();
    if (!panZoom) {
      return;
    }
    await fitViewport({
      nodes: nodeLookup,
      width: width2,
      height: height2,
      panZoom,
      minZoom: minZoom2,
      maxZoom: maxZoom2
    }, fitViewOptions2);
    fitViewResolver?.resolve(true);
    set3({ fitViewResolver: null });
  }
  return {
    ...getInitialState({
      nodes,
      edges,
      width,
      height,
      fitView,
      fitViewOptions,
      minZoom,
      maxZoom,
      nodeOrigin,
      nodeExtent,
      defaultNodes,
      defaultEdges,
      zIndexMode
    }),
    setNodes: (nodes2) => {
      const { nodeLookup, parentLookup, nodeOrigin: nodeOrigin2, nodeExtent: nodeExtent2, elevateNodesOnSelect, fitViewQueued, zIndexMode: zIndexMode2, nodesSelectionActive } = get3();
      const { nodesInitialized, hasSelectedNodes } = adoptUserNodes(nodes2, nodeLookup, parentLookup, {
        nodeOrigin: nodeOrigin2,
        nodeExtent: nodeExtent2,
        elevateNodesOnSelect,
        checkEquality: true,
        zIndexMode: zIndexMode2
      });
      const nextNodesSelectionActive = nodesSelectionActive && hasSelectedNodes;
      if (fitViewQueued && nodesInitialized) {
        resolveFitView();
        set3({
          nodes: nodes2,
          nodesInitialized,
          fitViewQueued: false,
          fitViewOptions: void 0,
          nodesSelectionActive: nextNodesSelectionActive
        });
      } else {
        set3({ nodes: nodes2, nodesInitialized, nodesSelectionActive: nextNodesSelectionActive });
      }
    },
    setEdges: (edges2) => {
      const { connectionLookup, edgeLookup } = get3();
      updateConnectionLookup(connectionLookup, edgeLookup, edges2);
      set3({ edges: edges2 });
    },
    setDefaultNodesAndEdges: (nodes2, edges2) => {
      if (nodes2) {
        const { setNodes } = get3();
        setNodes(nodes2);
        set3({ hasDefaultNodes: true });
      }
      if (edges2) {
        const { setEdges } = get3();
        setEdges(edges2);
        set3({ hasDefaultEdges: true });
      }
    },
    /*
     * Every node gets registered at a ResizeObserver. Whenever a node
     * changes its dimensions, this function is called to measure the
     * new dimensions and update the nodes.
     */
    updateNodeInternals: (updates) => {
      const { triggerNodeChanges, nodeLookup, parentLookup, domNode, nodeOrigin: nodeOrigin2, nodeExtent: nodeExtent2, debug, fitViewQueued, zIndexMode: zIndexMode2 } = get3();
      const { changes, updatedInternals } = updateNodeInternals(updates, nodeLookup, parentLookup, domNode, nodeOrigin2, nodeExtent2, zIndexMode2);
      if (!updatedInternals) {
        return;
      }
      updateAbsolutePositions(nodeLookup, parentLookup, { nodeOrigin: nodeOrigin2, nodeExtent: nodeExtent2, zIndexMode: zIndexMode2 });
      if (fitViewQueued) {
        resolveFitView();
        set3({ fitViewQueued: false, fitViewOptions: void 0 });
      } else {
        set3({});
      }
      if (changes?.length > 0) {
        if (debug) {
          console.log("React Flow: trigger node changes", changes);
        }
        triggerNodeChanges?.(changes);
      }
    },
    updateNodePositions: (nodeDragItems, dragging = false) => {
      const parentExpandChildren = [];
      let changes = [];
      const { nodeLookup, triggerNodeChanges, connection, updateConnection, onNodesChangeMiddlewareMap } = get3();
      for (const [id2, dragItem] of nodeDragItems) {
        const node = nodeLookup.get(id2);
        const expandParent = !!(node?.expandParent && node?.parentId && dragItem?.position);
        const change = {
          id: id2,
          type: "position",
          position: expandParent ? {
            x: Math.max(0, dragItem.position.x),
            y: Math.max(0, dragItem.position.y)
          } : dragItem.position,
          dragging
        };
        if (node && connection.inProgress && connection.fromNode.id === node.id) {
          const updatedFrom = getHandlePosition(node, connection.fromHandle, Position.Left, true);
          updateConnection({ ...connection, from: updatedFrom });
        }
        if (expandParent && node.parentId) {
          parentExpandChildren.push({
            id: id2,
            parentId: node.parentId,
            rect: {
              ...dragItem.internals.positionAbsolute,
              width: dragItem.measured.width ?? 0,
              height: dragItem.measured.height ?? 0
            }
          });
        }
        changes.push(change);
      }
      if (parentExpandChildren.length > 0) {
        const { parentLookup, nodeOrigin: nodeOrigin2 } = get3();
        const parentExpandChanges = handleExpandParent(parentExpandChildren, nodeLookup, parentLookup, nodeOrigin2);
        changes.push(...parentExpandChanges);
      }
      for (const middleware of onNodesChangeMiddlewareMap.values()) {
        changes = middleware(changes);
      }
      triggerNodeChanges(changes);
    },
    triggerNodeChanges: (changes) => {
      const { onNodesChange, setNodes, nodes: nodes2, hasDefaultNodes, debug } = get3();
      if (changes?.length) {
        if (hasDefaultNodes) {
          const updatedNodes = applyNodeChanges(changes, nodes2);
          setNodes(updatedNodes);
        }
        if (debug) {
          console.log("React Flow: trigger node changes", changes);
        }
        onNodesChange?.(changes);
      }
    },
    triggerEdgeChanges: (changes) => {
      const { onEdgesChange, setEdges, edges: edges2, hasDefaultEdges, debug } = get3();
      if (changes?.length) {
        if (hasDefaultEdges) {
          const updatedEdges = applyEdgeChanges(changes, edges2);
          setEdges(updatedEdges);
        }
        if (debug) {
          console.log("React Flow: trigger edge changes", changes);
        }
        onEdgesChange?.(changes);
      }
    },
    addSelectedNodes: (selectedNodeIds) => {
      const { multiSelectionActive, edgeLookup, nodeLookup, triggerNodeChanges, triggerEdgeChanges } = get3();
      if (multiSelectionActive) {
        const nodeChanges = selectedNodeIds.map((nodeId) => createSelectionChange(nodeId, true));
        triggerNodeChanges(nodeChanges);
        return;
      }
      triggerNodeChanges(getSelectionChanges(nodeLookup, /* @__PURE__ */ new Set([...selectedNodeIds])));
      triggerEdgeChanges(getSelectionChanges(edgeLookup));
    },
    addSelectedEdges: (selectedEdgeIds) => {
      const { multiSelectionActive, edgeLookup, nodeLookup, triggerNodeChanges, triggerEdgeChanges } = get3();
      if (multiSelectionActive) {
        const changedEdges = selectedEdgeIds.map((edgeId) => createSelectionChange(edgeId, true));
        triggerEdgeChanges(changedEdges);
        return;
      }
      triggerEdgeChanges(getSelectionChanges(edgeLookup, /* @__PURE__ */ new Set([...selectedEdgeIds])));
      triggerNodeChanges(getSelectionChanges(nodeLookup, /* @__PURE__ */ new Set()));
    },
    unselectNodesAndEdges: ({ nodes: nodes2, edges: edges2 } = {}) => {
      const { edges: storeEdges, nodes: storeNodes, nodeLookup, triggerNodeChanges, triggerEdgeChanges } = get3();
      const nodesToUnselect = nodes2 ? nodes2 : storeNodes;
      const edgesToUnselect = edges2 ? edges2 : storeEdges;
      const nodeChanges = [];
      for (const node of nodesToUnselect) {
        if (!node.selected) {
          continue;
        }
        nodeChanges.push(createSelectionChange(node.id, false));
      }
      const edgeChanges = [];
      for (const edge of edgesToUnselect) {
        if (!edge.selected) {
          continue;
        }
        edgeChanges.push(createSelectionChange(edge.id, false));
      }
      triggerNodeChanges(nodeChanges);
      triggerEdgeChanges(edgeChanges);
    },
    setMinZoom: (minZoom2) => {
      const { panZoom, maxZoom: maxZoom2 } = get3();
      panZoom?.setScaleExtent([minZoom2, maxZoom2]);
      set3({ minZoom: minZoom2 });
    },
    setMaxZoom: (maxZoom2) => {
      const { panZoom, minZoom: minZoom2 } = get3();
      panZoom?.setScaleExtent([minZoom2, maxZoom2]);
      set3({ maxZoom: maxZoom2 });
    },
    setTranslateExtent: (translateExtent) => {
      get3().panZoom?.setTranslateExtent(translateExtent);
      set3({ translateExtent });
    },
    resetSelectedElements: () => {
      const { edges: edges2, nodes: nodes2, triggerNodeChanges, triggerEdgeChanges, elementsSelectable } = get3();
      if (!elementsSelectable) {
        return;
      }
      const nodeChanges = nodes2.reduce((res, node) => node.selected ? [...res, createSelectionChange(node.id, false)] : res, []);
      const edgeChanges = edges2.reduce((res, edge) => edge.selected ? [...res, createSelectionChange(edge.id, false)] : res, []);
      triggerNodeChanges(nodeChanges);
      triggerEdgeChanges(edgeChanges);
    },
    setNodeExtent: (nextNodeExtent) => {
      const { nodes: nodes2, nodeLookup, parentLookup, nodeOrigin: nodeOrigin2, elevateNodesOnSelect, nodeExtent: nodeExtent2, zIndexMode: zIndexMode2 } = get3();
      if (nextNodeExtent[0][0] === nodeExtent2[0][0] && nextNodeExtent[0][1] === nodeExtent2[0][1] && nextNodeExtent[1][0] === nodeExtent2[1][0] && nextNodeExtent[1][1] === nodeExtent2[1][1]) {
        return;
      }
      adoptUserNodes(nodes2, nodeLookup, parentLookup, {
        nodeOrigin: nodeOrigin2,
        nodeExtent: nextNodeExtent,
        elevateNodesOnSelect,
        checkEquality: false,
        zIndexMode: zIndexMode2
      });
      set3({ nodeExtent: nextNodeExtent });
    },
    panBy: (delta) => {
      const { transform: transform2, width: width2, height: height2, panZoom, translateExtent } = get3();
      return panBy({ delta, panZoom, transform: transform2, translateExtent, width: width2, height: height2 });
    },
    setCenter: async (x, y, options) => {
      const { width: width2, height: height2, maxZoom: maxZoom2, panZoom } = get3();
      if (!panZoom) {
        return false;
      }
      const nextZoom = typeof options?.zoom !== "undefined" ? options.zoom : maxZoom2;
      await panZoom.setViewport({
        x: width2 / 2 - x * nextZoom,
        y: height2 / 2 - y * nextZoom,
        zoom: nextZoom
      }, { duration: options?.duration, ease: options?.ease, interpolate: options?.interpolate });
      return true;
    },
    cancelConnection: () => {
      set3({
        connection: { ...initialConnection }
      });
    },
    updateConnection: (connection) => {
      set3({ connection });
    },
    reset: () => set3({ ...getInitialState() })
  };
}, Object.is);
function ReactFlowProvider({ initialNodes: nodes, initialEdges: edges, defaultNodes, defaultEdges, initialWidth: width, initialHeight: height, initialMinZoom: minZoom, initialMaxZoom: maxZoom, initialFitViewOptions: fitViewOptions, fitView, nodeOrigin, nodeExtent, zIndexMode, children: children2 }) {
  const [store] = (0, import_react2.useState)(() => createStore2({
    nodes,
    edges,
    defaultNodes,
    defaultEdges,
    width,
    height,
    fitView,
    minZoom,
    maxZoom,
    fitViewOptions,
    nodeOrigin,
    nodeExtent,
    zIndexMode
  }));
  return (0, import_jsx_runtime.jsx)(Provider$1, { value: store, children: (0, import_jsx_runtime.jsx)(BatchProvider, { children: (0, import_jsx_runtime.jsx)(HandleConfigProvider, { children: children2 }) }) });
}
function Wrapper({ children: children2, nodes, edges, defaultNodes, defaultEdges, width, height, fitView, fitViewOptions, minZoom, maxZoom, nodeOrigin, nodeExtent, zIndexMode }) {
  const isWrapped = (0, import_react2.useContext)(StoreContext);
  if (isWrapped) {
    return (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: children2 });
  }
  return (0, import_jsx_runtime.jsx)(ReactFlowProvider, { initialNodes: nodes, initialEdges: edges, defaultNodes, defaultEdges, initialWidth: width, initialHeight: height, fitView, initialFitViewOptions: fitViewOptions, initialMinZoom: minZoom, initialMaxZoom: maxZoom, nodeOrigin, nodeExtent, zIndexMode, children: children2 });
}
var wrapperStyle = {
  width: "100%",
  height: "100%",
  overflow: "hidden",
  position: "relative",
  zIndex: 0
};
function ReactFlow({ nodes, edges, defaultNodes, defaultEdges, className, nodeTypes, edgeTypes, onNodeClick, onEdgeClick, onInit, onMove, onMoveStart, onMoveEnd, onConnect, onConnectStart, onConnectEnd, onClickConnectStart, onClickConnectEnd, onNodeMouseEnter, onNodeMouseMove, onNodeMouseLeave, onNodeContextMenu, onNodeDoubleClick, onNodeDragStart, onNodeDrag, onNodeDragStop, onNodesDelete, onEdgesDelete, onDelete, onSelectionChange, onSelectionDragStart, onSelectionDrag, onSelectionDragStop, onSelectionContextMenu, onSelectionStart, onSelectionEnd, onBeforeDelete, connectionMode, connectionLineType = ConnectionLineType.Bezier, connectionLineStyle, connectionLineComponent, connectionLineContainerStyle, deleteKeyCode = "Backspace", selectionKeyCode = "Shift", selectionOnDrag = false, selectionMode = SelectionMode.Full, panActivationKeyCode = "Space", multiSelectionKeyCode = isMacOs() ? "Meta" : "Control", zoomActivationKeyCode = isMacOs() ? "Meta" : "Control", snapToGrid, snapGrid, onlyRenderVisibleElements = false, selectNodesOnDrag, nodesDraggable, autoPanOnNodeFocus, nodesConnectable, nodesFocusable, nodeOrigin = defaultNodeOrigin, edgesFocusable, edgesReconnectable, elementsSelectable = true, defaultViewport: defaultViewport$1 = defaultViewport, minZoom = 0.5, maxZoom = 2, translateExtent = infiniteExtent, preventScrolling = true, nodeExtent, defaultMarkerColor = "#b1b1b7", zoomOnScroll = true, zoomOnPinch = true, panOnScroll = false, panOnScrollSpeed = 0.5, panOnScrollMode = PanOnScrollMode.Free, zoomOnDoubleClick = true, panOnDrag = true, onPaneClick, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, onPaneScroll, onPaneContextMenu, paneClickDistance = 1, nodeClickDistance = 0, children: children2, onReconnect, onReconnectStart, onReconnectEnd, onEdgeContextMenu, onEdgeDoubleClick, onEdgeMouseEnter, onEdgeMouseMove, onEdgeMouseLeave, reconnectRadius = 10, onNodesChange, onEdgesChange, noDragClassName = "nodrag", noWheelClassName = "nowheel", noPanClassName = "nopan", fitView, fitViewOptions, connectOnClick, attributionPosition, proOptions, defaultEdgeOptions, elevateNodesOnSelect = true, elevateEdgesOnSelect = false, disableKeyboardA11y = false, autoPanOnConnect, autoPanOnNodeDrag, autoPanOnSelection = true, autoPanSpeed, connectionRadius, isValidConnection, onError, style: style2, id: id2, nodeDragThreshold, connectionDragThreshold, viewport, onViewportChange, width, height, colorMode = "light", debug, onScroll, ariaLabelConfig, zIndexMode = "basic", ...rest }, ref) {
  const rfId = id2 || "1";
  const colorModeClassName = useColorModeClass(colorMode);
  const wrapperOnScroll = (0, import_react2.useCallback)((e) => {
    e.currentTarget.scrollTo({ top: 0, left: 0, behavior: "instant" });
    onScroll?.(e);
  }, [onScroll]);
  return (0, import_jsx_runtime.jsx)("div", { "data-testid": "rf__wrapper", ...rest, onScroll: wrapperOnScroll, style: { ...style2, ...wrapperStyle }, ref, className: cc(["react-flow", className, colorModeClassName]), id: id2, role: "application", children: (0, import_jsx_runtime.jsxs)(Wrapper, { nodes, edges, width, height, fitView, fitViewOptions, minZoom, maxZoom, nodeOrigin, nodeExtent, zIndexMode, children: [(0, import_jsx_runtime.jsx)(StoreUpdater, { nodes, edges, defaultNodes, defaultEdges, onConnect, onConnectStart, onConnectEnd, onClickConnectStart, onClickConnectEnd, nodesDraggable, autoPanOnNodeFocus, nodesConnectable, nodesFocusable, edgesFocusable, edgesReconnectable, elementsSelectable, elevateNodesOnSelect, elevateEdgesOnSelect, minZoom, maxZoom, nodeExtent, onNodesChange, onEdgesChange, snapToGrid, snapGrid, connectionMode, translateExtent, connectOnClick, defaultEdgeOptions, fitView, fitViewOptions, onNodesDelete, onEdgesDelete, onDelete, onNodeDragStart, onNodeDrag, onNodeDragStop, onSelectionDrag, onSelectionDragStart, onSelectionDragStop, onMove, onMoveStart, onMoveEnd, noPanClassName, nodeOrigin, rfId, autoPanOnConnect, autoPanOnNodeDrag, autoPanSpeed, onError, connectionRadius, isValidConnection, selectNodesOnDrag, nodeDragThreshold, connectionDragThreshold, onBeforeDelete, debug, ariaLabelConfig, zIndexMode }), (0, import_jsx_runtime.jsx)(GraphView, { onInit, onNodeClick, onEdgeClick, onNodeMouseEnter, onNodeMouseMove, onNodeMouseLeave, onNodeContextMenu, onNodeDoubleClick, nodeTypes, edgeTypes, connectionLineType, connectionLineStyle, connectionLineComponent, connectionLineContainerStyle, selectionKeyCode, selectionOnDrag, selectionMode, deleteKeyCode, multiSelectionKeyCode, panActivationKeyCode, zoomActivationKeyCode, onlyRenderVisibleElements, defaultViewport: defaultViewport$1, translateExtent, minZoom, maxZoom, preventScrolling, zoomOnScroll, zoomOnPinch, zoomOnDoubleClick, panOnScroll, panOnScrollSpeed, panOnScrollMode, panOnDrag, autoPanOnSelection, onPaneClick, onPaneMouseEnter, onPaneMouseMove, onPaneMouseLeave, onPaneScroll, onPaneContextMenu, paneClickDistance, nodeClickDistance, onSelectionContextMenu, onSelectionStart, onSelectionEnd, onReconnect, onReconnectStart, onReconnectEnd, onEdgeContextMenu, onEdgeDoubleClick, onEdgeMouseEnter, onEdgeMouseMove, onEdgeMouseLeave, reconnectRadius, defaultMarkerColor, noDragClassName, noWheelClassName, noPanClassName, rfId, disableKeyboardA11y, nodeExtent, viewport, onViewportChange, nodesDraggable }), (0, import_jsx_runtime.jsx)(SelectionListener, { onSelectionChange }), children2, (0, import_jsx_runtime.jsx)(Attribution, { proOptions, position: attributionPosition }), (0, import_jsx_runtime.jsx)(A11yDescriptions, { rfId, disableKeyboardA11y })] }) });
}
var index = fixedForwardRef(ReactFlow);
var selector$6 = (s) => s.domNode?.querySelector(".react-flow__edgelabel-renderer");
function EdgeLabelRenderer({ children: children2 }) {
  const edgeLabelRenderer = useStore(selector$6);
  if (!edgeLabelRenderer) {
    return null;
  }
  return (0, import_react_dom.createPortal)(children2, edgeLabelRenderer);
}
var error014 = errorMessages["error014"]();
function LinePattern({ dimensions, lineWidth, variant, className }) {
  return (0, import_jsx_runtime.jsx)("path", { strokeWidth: lineWidth, d: `M${dimensions[0] / 2} 0 V${dimensions[1]} M0 ${dimensions[1] / 2} H${dimensions[0]}`, className: cc(["react-flow__background-pattern", variant, className]) });
}
function DotPattern({ radius, className }) {
  return (0, import_jsx_runtime.jsx)("circle", { cx: radius, cy: radius, r: radius, className: cc(["react-flow__background-pattern", "dots", className]) });
}
var BackgroundVariant;
(function(BackgroundVariant2) {
  BackgroundVariant2["Lines"] = "lines";
  BackgroundVariant2["Dots"] = "dots";
  BackgroundVariant2["Cross"] = "cross";
})(BackgroundVariant || (BackgroundVariant = {}));
var defaultSize = {
  [BackgroundVariant.Dots]: 1,
  [BackgroundVariant.Lines]: 1,
  [BackgroundVariant.Cross]: 6
};
var selector$3 = (s) => ({ transform: s.transform, patternId: `pattern-${s.rfId}` });
function BackgroundComponent({
  id: id2,
  variant = BackgroundVariant.Dots,
  // only used for dots and cross
  gap = 20,
  // only used for lines and cross
  size,
  lineWidth = 1,
  offset = 0,
  color: color2,
  bgColor,
  style: style2,
  className,
  patternClassName
}) {
  const ref = (0, import_react2.useRef)(null);
  const { transform: transform2, patternId } = useStore(selector$3, shallow$1);
  const patternSize = size || defaultSize[variant];
  const isDots = variant === BackgroundVariant.Dots;
  const isCross = variant === BackgroundVariant.Cross;
  const gapXY = Array.isArray(gap) ? gap : [gap, gap];
  const scaledGap = [gapXY[0] * transform2[2] || 1, gapXY[1] * transform2[2] || 1];
  const scaledSize = patternSize * transform2[2];
  const offsetXY = Array.isArray(offset) ? offset : [offset, offset];
  const patternDimensions = isCross ? [scaledSize, scaledSize] : scaledGap;
  const scaledOffset = [
    offsetXY[0] * transform2[2] + patternDimensions[0] / 2,
    offsetXY[1] * transform2[2] + patternDimensions[1] / 2
  ];
  const _patternId = `${patternId}${id2 ? id2 : ""}`;
  return (0, import_jsx_runtime.jsxs)("svg", { className: cc(["react-flow__background", className]), style: {
    ...style2,
    ...containerStyle,
    "--xy-background-color-props": bgColor,
    "--xy-background-pattern-color-props": color2
  }, ref, "data-testid": "rf__background", children: [(0, import_jsx_runtime.jsx)("pattern", { id: _patternId, x: transform2[0] % scaledGap[0], y: transform2[1] % scaledGap[1], width: scaledGap[0], height: scaledGap[1], patternUnits: "userSpaceOnUse", patternTransform: `translate(-${scaledOffset[0]},-${scaledOffset[1]})`, children: isDots ? (0, import_jsx_runtime.jsx)(DotPattern, { radius: scaledSize / 2, className: patternClassName }) : (0, import_jsx_runtime.jsx)(LinePattern, { dimensions: patternDimensions, lineWidth, variant, className: patternClassName }) }), (0, import_jsx_runtime.jsx)("rect", { x: "0", y: "0", width: "100%", height: "100%", fill: `url(#${_patternId})` })] });
}
BackgroundComponent.displayName = "Background";
var Background = (0, import_react2.memo)(BackgroundComponent);
function PlusIcon() {
  return (0, import_jsx_runtime.jsx)("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 32 32", children: (0, import_jsx_runtime.jsx)("path", { d: "M32 18.133H18.133V32h-4.266V18.133H0v-4.266h13.867V0h4.266v13.867H32z" }) });
}
function MinusIcon() {
  return (0, import_jsx_runtime.jsx)("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 32 5", children: (0, import_jsx_runtime.jsx)("path", { d: "M0 0h32v4.2H0z" }) });
}
function FitViewIcon() {
  return (0, import_jsx_runtime.jsx)("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 32 30", children: (0, import_jsx_runtime.jsx)("path", { d: "M3.692 4.63c0-.53.4-.938.939-.938h5.215V0H4.708C2.13 0 0 2.054 0 4.63v5.216h3.692V4.631zM27.354 0h-5.2v3.692h5.17c.53 0 .984.4.984.939v5.215H32V4.631A4.624 4.624 0 0027.354 0zm.954 24.83c0 .532-.4.94-.939.94h-5.215v3.768h5.215c2.577 0 4.631-2.13 4.631-4.707v-5.139h-3.692v5.139zm-23.677.94c-.531 0-.939-.4-.939-.94v-5.138H0v5.139c0 2.577 2.13 4.707 4.708 4.707h5.138V25.77H4.631z" }) });
}
function LockIcon() {
  return (0, import_jsx_runtime.jsx)("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 25 32", children: (0, import_jsx_runtime.jsx)("path", { d: "M21.333 10.667H19.81V7.619C19.81 3.429 16.38 0 12.19 0 8 0 4.571 3.429 4.571 7.619v3.048H3.048A3.056 3.056 0 000 13.714v15.238A3.056 3.056 0 003.048 32h18.285a3.056 3.056 0 003.048-3.048V13.714a3.056 3.056 0 00-3.048-3.047zM12.19 24.533a3.056 3.056 0 01-3.047-3.047 3.056 3.056 0 013.047-3.048 3.056 3.056 0 013.048 3.048 3.056 3.056 0 01-3.048 3.047zm4.724-13.866H7.467V7.619c0-2.59 2.133-4.724 4.723-4.724 2.591 0 4.724 2.133 4.724 4.724v3.048z" }) });
}
function UnlockIcon() {
  return (0, import_jsx_runtime.jsx)("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 25 32", children: (0, import_jsx_runtime.jsx)("path", { d: "M21.333 10.667H19.81V7.619C19.81 3.429 16.38 0 12.19 0c-4.114 1.828-1.37 2.133.305 2.438 1.676.305 4.42 2.59 4.42 5.181v3.048H3.047A3.056 3.056 0 000 13.714v15.238A3.056 3.056 0 003.048 32h18.285a3.056 3.056 0 003.048-3.048V13.714a3.056 3.056 0 00-3.048-3.047zM12.19 24.533a3.056 3.056 0 01-3.047-3.047 3.056 3.056 0 013.047-3.048 3.056 3.056 0 013.048 3.048 3.056 3.056 0 01-3.048 3.047z" }) });
}
function ControlButton({ children: children2, className, ...rest }) {
  return (0, import_jsx_runtime.jsx)("button", { type: "button", className: cc(["react-flow__controls-button", className]), ...rest, children: children2 });
}
var selector$2 = (s) => ({
  isInteractive: s.nodesDraggable || s.nodesConnectable || s.elementsSelectable,
  minZoomReached: s.transform[2] <= s.minZoom,
  maxZoomReached: s.transform[2] >= s.maxZoom,
  ariaLabelConfig: s.ariaLabelConfig
});
function ControlsComponent({ style: style2, showZoom = true, showFitView = true, showInteractive = true, fitViewOptions, onZoomIn, onZoomOut, onFitView, onInteractiveChange, className, children: children2, position = "bottom-left", orientation = "vertical", "aria-label": ariaLabel }) {
  const store = useStoreApi();
  const { isInteractive, minZoomReached, maxZoomReached, ariaLabelConfig } = useStore(selector$2, shallow$1);
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const onZoomInHandler = () => {
    zoomIn();
    onZoomIn?.();
  };
  const onZoomOutHandler = () => {
    zoomOut();
    onZoomOut?.();
  };
  const onFitViewHandler = () => {
    fitView(fitViewOptions);
    onFitView?.();
  };
  const onToggleInteractivity = () => {
    store.setState({
      nodesDraggable: !isInteractive,
      nodesConnectable: !isInteractive,
      elementsSelectable: !isInteractive
    });
    onInteractiveChange?.(!isInteractive);
  };
  const orientationClass = orientation === "horizontal" ? "horizontal" : "vertical";
  return (0, import_jsx_runtime.jsxs)(Panel, { className: cc(["react-flow__controls", orientationClass, className]), position, style: style2, "data-testid": "rf__controls", "aria-label": ariaLabel ?? ariaLabelConfig["controls.ariaLabel"], children: [showZoom && (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [(0, import_jsx_runtime.jsx)(ControlButton, { onClick: onZoomInHandler, className: "react-flow__controls-zoomin", title: ariaLabelConfig["controls.zoomIn.ariaLabel"], "aria-label": ariaLabelConfig["controls.zoomIn.ariaLabel"], disabled: maxZoomReached, children: (0, import_jsx_runtime.jsx)(PlusIcon, {}) }), (0, import_jsx_runtime.jsx)(ControlButton, { onClick: onZoomOutHandler, className: "react-flow__controls-zoomout", title: ariaLabelConfig["controls.zoomOut.ariaLabel"], "aria-label": ariaLabelConfig["controls.zoomOut.ariaLabel"], disabled: minZoomReached, children: (0, import_jsx_runtime.jsx)(MinusIcon, {}) })] }), showFitView && (0, import_jsx_runtime.jsx)(ControlButton, { className: "react-flow__controls-fitview", onClick: onFitViewHandler, title: ariaLabelConfig["controls.fitView.ariaLabel"], "aria-label": ariaLabelConfig["controls.fitView.ariaLabel"], children: (0, import_jsx_runtime.jsx)(FitViewIcon, {}) }), showInteractive && (0, import_jsx_runtime.jsx)(ControlButton, { className: "react-flow__controls-interactive", onClick: onToggleInteractivity, title: ariaLabelConfig["controls.interactive.ariaLabel"], "aria-label": ariaLabelConfig["controls.interactive.ariaLabel"], children: isInteractive ? (0, import_jsx_runtime.jsx)(UnlockIcon, {}) : (0, import_jsx_runtime.jsx)(LockIcon, {}) }), children2] });
}
ControlsComponent.displayName = "Controls";
var Controls = (0, import_react2.memo)(ControlsComponent);
function MiniMapNodeComponent({ id: id2, x, y, width, height, style: style2, color: color2, strokeColor, strokeWidth, className, borderRadius, shapeRendering, selected: selected2, onClick }) {
  const { background, backgroundColor } = style2 || {};
  const fill = color2 || background || backgroundColor;
  return (0, import_jsx_runtime.jsx)("rect", { className: cc(["react-flow__minimap-node", { selected: selected2 }, className]), x, y, rx: borderRadius, ry: borderRadius, width, height, style: {
    fill,
    stroke: strokeColor,
    strokeWidth
  }, shapeRendering, onClick: onClick ? (event) => onClick(event, id2) : void 0 });
}
var MiniMapNode = (0, import_react2.memo)(MiniMapNodeComponent);
var selectorNodeIds = (s) => s.nodes.map((node) => node.id);
var getAttrFunction = (func) => func instanceof Function ? func : () => func;
function MiniMapNodes({
  nodeStrokeColor,
  nodeColor,
  nodeClassName = "",
  nodeBorderRadius = 5,
  nodeStrokeWidth,
  /*
   * We need to rename the prop to be `CapitalCase` so that JSX will render it as
   * a component properly.
   */
  nodeComponent: NodeComponent = MiniMapNode,
  onClick
}) {
  const nodeIds = useStore(selectorNodeIds, shallow$1);
  const nodeColorFunc = getAttrFunction(nodeColor);
  const nodeStrokeColorFunc = getAttrFunction(nodeStrokeColor);
  const nodeClassNameFunc = getAttrFunction(nodeClassName);
  const shapeRendering = typeof window === "undefined" || !!window.chrome ? "crispEdges" : "geometricPrecision";
  return (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: nodeIds.map((nodeId) => (
    /*
     * The split of responsibilities between MiniMapNodes and
     * NodeComponentWrapper may appear weird. However, it’s designed to
     * minimize the cost of updates when individual nodes change.
     *
     * For more details, see a similar commit in `NodeRenderer/index.tsx`.
     */
    (0, import_jsx_runtime.jsx)(NodeComponentWrapper, { id: nodeId, nodeColorFunc, nodeStrokeColorFunc, nodeClassNameFunc, nodeBorderRadius, nodeStrokeWidth, NodeComponent, onClick, shapeRendering }, nodeId)
  )) });
}
function NodeComponentWrapperInner({ id: id2, nodeColorFunc, nodeStrokeColorFunc, nodeClassNameFunc, nodeBorderRadius, nodeStrokeWidth, shapeRendering, NodeComponent, onClick }) {
  const { node, x, y, width, height } = useStore((s) => {
    const node2 = s.nodeLookup.get(id2);
    if (!node2) {
      return { node: void 0, x: 0, y: 0, width: 0, height: 0 };
    }
    const userNode = node2.internals.userNode;
    const { x: x2, y: y2 } = node2.internals.positionAbsolute;
    const { width: width2, height: height2 } = getNodeDimensions(userNode);
    return {
      node: userNode,
      x: x2,
      y: y2,
      width: width2,
      height: height2
    };
  }, shallow$1);
  if (!node || node.hidden || !nodeHasDimensions(node)) {
    return null;
  }
  return (0, import_jsx_runtime.jsx)(NodeComponent, { x, y, width, height, style: node.style, selected: !!node.selected, className: nodeClassNameFunc(node), color: nodeColorFunc(node), borderRadius: nodeBorderRadius, strokeColor: nodeStrokeColorFunc(node), strokeWidth: nodeStrokeWidth, shapeRendering, onClick, id: node.id });
}
var NodeComponentWrapper = (0, import_react2.memo)(NodeComponentWrapperInner);
var MiniMapNodes$1 = (0, import_react2.memo)(MiniMapNodes);
var defaultWidth = 200;
var defaultHeight = 150;
var filterHidden = (node) => !node.hidden;
var selector$1 = (s) => {
  const viewBB = {
    x: -s.transform[0] / s.transform[2],
    y: -s.transform[1] / s.transform[2],
    width: s.width / s.transform[2],
    height: s.height / s.transform[2]
  };
  let hasVisibleNode = false;
  for (const node of s.nodeLookup.values()) {
    if (!node.hidden) {
      hasVisibleNode = true;
      break;
    }
  }
  return {
    viewBB,
    boundingRect: hasVisibleNode ? getBoundsOfRects(getInternalNodesBounds(s.nodeLookup, { filter: filterHidden }), viewBB) : viewBB,
    rfId: s.rfId,
    panZoom: s.panZoom,
    translateExtent: s.translateExtent,
    flowWidth: s.width,
    flowHeight: s.height,
    ariaLabelConfig: s.ariaLabelConfig
  };
};
var rectEqual = (a, b) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
var areEqual = (a, b) => rectEqual(a.viewBB, b.viewBB) && rectEqual(a.boundingRect, b.boundingRect) && a.rfId === b.rfId && a.panZoom === b.panZoom && a.translateExtent === b.translateExtent && a.flowWidth === b.flowWidth && a.flowHeight === b.flowHeight && a.ariaLabelConfig === b.ariaLabelConfig;
var ARIA_LABEL_KEY = "react-flow__minimap-desc";
function MiniMapComponent({
  style: style2,
  className,
  nodeStrokeColor,
  nodeColor,
  nodeClassName = "",
  nodeBorderRadius = 5,
  nodeStrokeWidth,
  /*
   * We need to rename the prop to be `CapitalCase` so that JSX will render it as
   * a component properly.
   */
  nodeComponent,
  bgColor,
  maskColor,
  maskStrokeColor,
  maskStrokeWidth,
  position = "bottom-right",
  onClick,
  onNodeClick,
  pannable = false,
  zoomable = false,
  ariaLabel,
  inversePan,
  zoomStep = 1,
  offsetScale = 5
}) {
  const store = useStoreApi();
  const svg = (0, import_react2.useRef)(null);
  const { boundingRect, panZoom, viewBB, rfId, translateExtent, flowWidth, flowHeight, ariaLabelConfig } = useStore(selector$1, areEqual);
  const elementWidth = style2?.width ?? defaultWidth;
  const elementHeight = style2?.height ?? defaultHeight;
  const scaledWidth = boundingRect.width / elementWidth;
  const scaledHeight = boundingRect.height / elementHeight;
  const viewScale = Math.max(scaledWidth, scaledHeight);
  const viewWidth = viewScale * elementWidth;
  const viewHeight = viewScale * elementHeight;
  const offset = offsetScale * viewScale;
  const x = boundingRect.x - (viewWidth - boundingRect.width) / 2 - offset;
  const y = boundingRect.y - (viewHeight - boundingRect.height) / 2 - offset;
  const width = viewWidth + offset * 2;
  const height = viewHeight + offset * 2;
  const labelledBy = `${ARIA_LABEL_KEY}-${rfId}`;
  const viewScaleRef = (0, import_react2.useRef)(0);
  const minimapInstance = (0, import_react2.useRef)();
  viewScaleRef.current = viewScale;
  (0, import_react2.useEffect)(() => {
    const currentPanZoom = store.getState().panZoom;
    if (svg.current && currentPanZoom) {
      minimapInstance.current = XYMinimap({
        domNode: svg.current,
        panZoom: currentPanZoom,
        getTransform: () => store.getState().transform,
        getViewScale: () => viewScaleRef.current
      });
      return () => {
        minimapInstance.current?.destroy();
      };
    }
  }, [panZoom]);
  (0, import_react2.useEffect)(() => {
    minimapInstance.current?.update({
      translateExtent,
      width: flowWidth,
      height: flowHeight,
      inversePan,
      pannable,
      zoomStep,
      zoomable
    });
  }, [pannable, zoomable, inversePan, zoomStep, translateExtent, flowWidth, flowHeight]);
  const onSvgClick = onClick ? (event) => {
    const [x2, y2] = minimapInstance.current?.pointer(event) || [0, 0];
    onClick(event, { x: x2, y: y2 });
  } : void 0;
  const nodeClickHandler = (0, import_react2.useCallback)((event, nodeId) => {
    const node = store.getState().nodeLookup.get(nodeId).internals.userNode;
    onNodeClick?.(event, node);
  }, [onNodeClick]);
  const onSvgNodeClick = onNodeClick ? nodeClickHandler : void 0;
  const _ariaLabel = ariaLabel ?? ariaLabelConfig["minimap.ariaLabel"];
  return (0, import_jsx_runtime.jsx)(Panel, { position, style: {
    ...style2,
    "--xy-minimap-background-color-props": typeof bgColor === "string" ? bgColor : void 0,
    "--xy-minimap-mask-background-color-props": typeof maskColor === "string" ? maskColor : void 0,
    "--xy-minimap-mask-stroke-color-props": typeof maskStrokeColor === "string" ? maskStrokeColor : void 0,
    "--xy-minimap-mask-stroke-width-props": typeof maskStrokeWidth === "number" ? maskStrokeWidth * viewScale : void 0,
    "--xy-minimap-node-background-color-props": typeof nodeColor === "string" ? nodeColor : void 0,
    "--xy-minimap-node-stroke-color-props": typeof nodeStrokeColor === "string" ? nodeStrokeColor : void 0,
    "--xy-minimap-node-stroke-width-props": typeof nodeStrokeWidth === "number" ? nodeStrokeWidth : void 0
  }, className: cc(["react-flow__minimap", className]), "data-testid": "rf__minimap", children: (0, import_jsx_runtime.jsxs)("svg", { width: elementWidth, height: elementHeight, viewBox: `${x} ${y} ${width} ${height}`, className: "react-flow__minimap-svg", role: "img", "aria-labelledby": labelledBy, ref: svg, onClick: onSvgClick, children: [_ariaLabel && (0, import_jsx_runtime.jsx)("title", { id: labelledBy, children: _ariaLabel }), (0, import_jsx_runtime.jsx)(MiniMapNodes$1, { onClick: onSvgNodeClick, nodeColor, nodeStrokeColor, nodeBorderRadius, nodeClassName, nodeStrokeWidth, nodeComponent }), (0, import_jsx_runtime.jsx)("path", { className: "react-flow__minimap-mask", d: `M${x - offset},${y - offset}h${width + offset * 2}v${height + offset * 2}h${-width - offset * 2}z
        M${viewBB.x},${viewBB.y}h${viewBB.width}v${viewBB.height}h${-viewBB.width}z`, fillRule: "evenodd", pointerEvents: "none" })] }) });
}
MiniMapComponent.displayName = "MiniMap";
var MiniMap = (0, import_react2.memo)(MiniMapComponent);
var scaleSelector = (calculateScale) => (store) => calculateScale ? `${Math.max(1 / store.transform[2], 1)}` : void 0;
var defaultPositions = {
  [ResizeControlVariant.Line]: "right",
  [ResizeControlVariant.Handle]: "bottom-right"
};
function ResizeControl({ nodeId, position, variant = ResizeControlVariant.Handle, className, style: style2 = void 0, children: children2, color: color2, minWidth = 10, minHeight = 10, maxWidth = Number.MAX_VALUE, maxHeight = Number.MAX_VALUE, keepAspectRatio = false, resizeDirection, autoScale = true, shouldResize, onResizeStart, onResize, onResizeEnd }) {
  const contextNodeId = useNodeId();
  const id2 = typeof nodeId === "string" ? nodeId : contextNodeId;
  const store = useStoreApi();
  const resizeControlRef = (0, import_react2.useRef)(null);
  const isHandleControl = variant === ResizeControlVariant.Handle;
  const scale = useStore((0, import_react2.useCallback)(scaleSelector(isHandleControl && autoScale), [isHandleControl, autoScale]), shallow$1);
  const resizer = (0, import_react2.useRef)(null);
  const controlPosition = position ?? defaultPositions[variant];
  (0, import_react2.useEffect)(() => {
    if (!resizeControlRef.current || !id2) {
      return;
    }
    if (!resizer.current) {
      resizer.current = XYResizer({
        domNode: resizeControlRef.current,
        nodeId: id2,
        getStoreItems: () => {
          const { nodeLookup, transform: transform2, snapGrid, snapToGrid, nodeOrigin, domNode } = store.getState();
          return {
            nodeLookup,
            transform: transform2,
            snapGrid,
            snapToGrid,
            nodeOrigin,
            paneDomNode: domNode
          };
        },
        onChange: (change, childChanges) => {
          const { triggerNodeChanges, nodeLookup, parentLookup, nodeOrigin } = store.getState();
          const changes = [];
          const nextPosition = { x: change.x, y: change.y };
          const node = nodeLookup.get(id2);
          if (node && node.expandParent && node.parentId) {
            const origin = node.origin ?? nodeOrigin;
            const width = change.width ?? node.measured.width ?? 0;
            const height = change.height ?? node.measured.height ?? 0;
            const child = {
              id: node.id,
              parentId: node.parentId,
              rect: {
                width,
                height,
                ...evaluateAbsolutePosition({
                  x: change.x ?? node.position.x,
                  y: change.y ?? node.position.y
                }, { width, height }, node.parentId, nodeLookup, origin)
              }
            };
            const parentExpandChanges = handleExpandParent([child], nodeLookup, parentLookup, nodeOrigin);
            changes.push(...parentExpandChanges);
            nextPosition.x = change.x ? Math.max(origin[0] * width, change.x) : void 0;
            nextPosition.y = change.y ? Math.max(origin[1] * height, change.y) : void 0;
          }
          if (nextPosition.x !== void 0 && nextPosition.y !== void 0) {
            const positionChange = {
              id: id2,
              type: "position",
              position: { ...nextPosition }
            };
            changes.push(positionChange);
          }
          if (change.width !== void 0 && change.height !== void 0) {
            const setAttributes = !resizeDirection ? true : resizeDirection === "horizontal" ? "width" : "height";
            const dimensionChange = {
              id: id2,
              type: "dimensions",
              resizing: true,
              setAttributes,
              dimensions: {
                width: change.width,
                height: change.height
              }
            };
            changes.push(dimensionChange);
          }
          for (const childChange of childChanges) {
            const positionChange = {
              ...childChange,
              type: "position"
            };
            changes.push(positionChange);
          }
          triggerNodeChanges(changes);
        },
        onEnd: ({ width, height }) => {
          const dimensionChange = {
            id: id2,
            type: "dimensions",
            resizing: false,
            dimensions: {
              width,
              height
            }
          };
          store.getState().triggerNodeChanges([dimensionChange]);
        }
      });
    }
    resizer.current.update({
      controlPosition,
      boundaries: {
        minWidth,
        minHeight,
        maxWidth,
        maxHeight
      },
      keepAspectRatio,
      resizeDirection,
      onResizeStart,
      onResize,
      onResizeEnd,
      shouldResize
    });
    return () => {
      resizer.current?.destroy();
    };
  }, [
    controlPosition,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    keepAspectRatio,
    onResizeStart,
    onResize,
    onResizeEnd,
    shouldResize
  ]);
  const positionClassNames = controlPosition.split("-");
  return (0, import_jsx_runtime.jsx)("div", { className: cc(["react-flow__resize-control", "nodrag", ...positionClassNames, variant, className]), ref: resizeControlRef, style: {
    ...style2,
    scale,
    ...color2 && { [isHandleControl ? "backgroundColor" : "borderColor"]: color2 }
  }, children: children2 });
}
var NodeResizeControl = (0, import_react2.memo)(ResizeControl);

// src/shared/studio.ts
var STUDIO_MAX_BRANCHES = 8;
var STUDIO_MAX_FORM_FIELDS = 24;
var STUDIO_MAX_TOOL_PARAMS = 16;
var STUDIO_MAX_TOOL_NAME = 80;
var STUDIO_MAX_TOOL_DESCRIPTION = 600;
var FORM_FIELD_TYPES = ["text", "textarea", "number", "date", "select"];
var BRANCH_OPERATORS = [
  "equals",
  "not_equals",
  "contains",
  "gt",
  "gte",
  "lt",
  "lte",
  "exists"
];
var TOOL_HANDLERS = ["log", "http", "agent"];
function isTerminalRun(status) {
  return status === "completed" || status === "failed" || status === "cancelled";
}
function isRecord(value2) {
  return typeof value2 === "object" && value2 !== null && !Array.isArray(value2);
}
function parseFormFields(value2) {
  if (!Array.isArray(value2)) return [];
  const fields = [];
  for (const entry of value2.slice(0, STUDIO_MAX_FORM_FIELDS)) {
    if (!isRecord(entry)) continue;
    const key = typeof entry.key === "string" ? entry.key.trim() : "";
    const label2 = typeof entry.label === "string" ? entry.label.trim() : "";
    if (key === "" || label2 === "") continue;
    const type = FORM_FIELD_TYPES.includes(entry.type) ? entry.type : "text";
    const options = Array.isArray(entry.options) ? entry.options.filter(isRecord).map((option) => ({
      value: typeof option.value === "string" ? option.value : "",
      label: typeof option.label === "string" ? option.label : ""
    })).filter((option) => option.value !== "" && option.label !== "") : [];
    fields.push({
      key,
      label: label2,
      type,
      ...entry.required === true ? { required: true } : {},
      ...typeof entry.placeholder === "string" ? { placeholder: entry.placeholder } : {},
      ...typeof entry.defaultValue === "string" ? { defaultValue: entry.defaultValue } : {},
      ...options.length === 0 ? {} : { options }
    });
  }
  return fields;
}
function parseBranches(value2) {
  if (!Array.isArray(value2)) return [];
  const branches = [];
  for (const entry of value2.slice(0, STUDIO_MAX_BRANCHES)) {
    if (!isRecord(entry)) continue;
    const id2 = typeof entry.id === "string" ? entry.id.trim() : "";
    const label2 = typeof entry.label === "string" ? entry.label.trim() : "";
    if (id2 === "" || label2 === "") continue;
    const operator = BRANCH_OPERATORS.includes(entry.operator) ? entry.operator : "equals";
    branches.push({
      id: id2,
      label: label2,
      field: typeof entry.field === "string" ? entry.field : "",
      operator,
      value: typeof entry.value === "string" ? entry.value : "",
      ...entry.isDefault === true ? { isDefault: true } : {}
    });
  }
  return branches;
}

// src/shared/studio-tools.ts
var TOOL_ICON_OPTIONS = [
  "zap",
  "globe",
  "spark",
  "search",
  "file",
  "package",
  "ship",
  "check",
  "user",
  "bolt",
  "clock",
  "branch",
  "play",
  "stop"
];
var TOOL_HANDLER_LABELS = {
  log: "\u8BB0\u5F55\u65E5\u5FD7",
  http: "HTTP \u8BF7\u6C42",
  agent: "Agent \u4EFB\u52A1"
};
var TOOL_ID = /^[A-Za-z0-9_-]{1,64}$/;
var PARAM_KEY = /^[A-Za-z0-9_.-]{1,60}$/;
var METHODS = /* @__PURE__ */ new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);
function clip(value2, max) {
  return typeof value2 === "string" ? value2.slice(0, max) : "";
}
function normalizeCustomTool(value2) {
  if (!isRecord(value2)) return { ok: false, errors: ["\u5DE5\u5177\u5FC5\u987B\u662F\u5BF9\u8C61"] };
  const errors = [];
  const id2 = typeof value2.id === "string" ? value2.id : "";
  if (!TOOL_ID.test(id2)) errors.push("\u5DE5\u5177 ID \u65E0\u6548");
  const name2 = typeof value2.name === "string" ? value2.name.trim() : "";
  if (name2.length < 1 || name2.length > STUDIO_MAX_TOOL_NAME) {
    errors.push(`\u5DE5\u5177\u540D\u79F0\u9700\u8981 1-${STUDIO_MAX_TOOL_NAME} \u4E2A\u5B57\u7B26`);
  }
  const description = clip(value2.description, STUDIO_MAX_TOOL_DESCRIPTION);
  const icon = typeof value2.icon === "string" && value2.icon !== "" ? value2.icon.slice(0, 40) : "zap";
  const handler = TOOL_HANDLERS.includes(value2.handler) ? value2.handler : void 0;
  if (handler === void 0) errors.push("\u672A\u77E5\u7684\u5DE5\u5177\u6267\u884C\u65B9\u5F0F");
  const parameters = parseFormFields(value2.parameters).slice(0, STUDIO_MAX_TOOL_PARAMS);
  const keys = /* @__PURE__ */ new Set();
  for (const parameter of parameters) {
    if (!PARAM_KEY.test(parameter.key)) {
      errors.push(`\u53C2\u6570\u952E\u65E0\u6548\uFF1A${parameter.key}`);
    }
    if (keys.has(parameter.key)) errors.push(`\u53C2\u6570\u952E\u91CD\u590D\uFF1A${parameter.key}`);
    keys.add(parameter.key);
  }
  const method = typeof value2.method === "string" && METHODS.has(value2.method) ? value2.method : "POST";
  const version = Number(value2.version);
  const createdAt = typeof value2.createdAt === "string" && !Number.isNaN(Date.parse(value2.createdAt)) ? value2.createdAt : (/* @__PURE__ */ new Date(0)).toISOString();
  const updatedAt = typeof value2.updatedAt === "string" && !Number.isNaN(Date.parse(value2.updatedAt)) ? value2.updatedAt : createdAt;
  if (errors.length > 0 || handler === void 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      id: id2,
      name: name2,
      description,
      icon,
      handler,
      parameters,
      messageTemplate: clip(value2.messageTemplate, 2e4),
      promptTemplate: clip(value2.promptTemplate, 2e4),
      method,
      urlTemplate: clip(value2.urlTemplate, 2e3),
      bodyTemplate: clip(value2.bodyTemplate, 2e4),
      dryRun: value2.dryRun !== false,
      ...value2.trade === true ? { trade: true } : {},
      ...value2.builtin === true ? { builtin: true } : {},
      version: Number.isInteger(version) && version > 0 ? version : 1,
      createdAt,
      updatedAt
    }
  };
}
function toolTypeId(toolId) {
  return `tool.${toolId}`;
}
function toolHandlerLabel(handler) {
  return TOOL_HANDLER_LABELS[handler];
}
function parameterField(parameter) {
  return {
    key: parameter.key,
    label: parameter.label,
    type: parameter.type,
    ...parameter.required === true ? { required: true } : {},
    ...parameter.placeholder === void 0 ? {} : { placeholder: parameter.placeholder },
    ...parameter.defaultValue === void 0 ? {} : { defaultValue: parameter.defaultValue },
    ...parameter.options === void 0 ? {} : { options: parameter.options }
  };
}
function toolNodeType(tool) {
  const agent = tool.handler === "agent";
  return {
    id: toolTypeId(tool.id),
    label: tool.name,
    category: "action",
    primitive: agent ? "agent" : "action",
    mode: `tool:${tool.handler}`,
    icon: tool.icon,
    accent: agent ? "var(--tf-kind-agent)" : "var(--tf-kind-auto)",
    description: tool.description.trim() !== "" ? tool.description : `\u81EA\u5B9A\u4E49\u5DE5\u5177 \xB7 ${toolHandlerLabel(tool.handler)}`,
    defaultTitle: tool.name,
    fields: tool.parameters.map(parameterField),
    customTool: true,
    ...tool.trade === true ? { trade: true } : {}
  };
}
function toolFieldDefaults(tool) {
  const fields = {};
  for (const parameter of tool.parameters) {
    if (parameter.defaultValue !== void 0 && parameter.defaultValue !== "") {
      fields[parameter.key] = parameter.type === "number" ? Number(parameter.defaultValue) : parameter.defaultValue;
      continue;
    }
    if (parameter.type === "select") {
      fields[parameter.key] = parameter.options?.[0]?.value ?? "";
    } else if (parameter.type === "number") {
      fields[parameter.key] = 0;
    } else {
      fields[parameter.key] = "";
    }
  }
  return fields;
}
function createToolNode(tool, id2, position) {
  return {
    id: id2,
    typeId: toolTypeId(tool.id),
    title: tool.name,
    description: tool.description,
    position: { x: Math.round(position.x), y: Math.round(position.y) },
    fields: toolFieldDefaults(tool),
    tool
  };
}

// src/shared/studio-registry.ts
var CATEGORY_ORDER = ["source", "control", "action"];
var CATEGORY_META = {
  source: {
    id: "source",
    label: "\u4FE1\u6E90",
    eyebrow: "Source",
    description: "\u624B\u52A8\u3001\u5B9A\u65F6\u3001\u4E8B\u4EF6\uFF0C\u6216\u6587\u4EF6\u4E0E\u63A5\u53E3",
    accent: "var(--tf-run-await)"
  },
  control: {
    id: "control",
    label: "\u63A7\u5236",
    eyebrow: "Control",
    description: "\u987A\u5E8F\u3001\u5206\u652F\u3001\u7B49\u5F85\u4E0E\u7ED3\u675F",
    accent: "var(--tf-steel)"
  },
  action: {
    id: "action",
    label: "\u52A8\u4F5C",
    eyebrow: "Action",
    description: "\u4EBA\u6765\u5904\u7406\uFF0C\u6216\u7531\u7CFB\u7EDF\u6267\u884C",
    accent: "var(--tf-moss)"
  }
};
var COUNTRY_OPTIONS = [
  { value: "\u97E9\u56FD", label: "\u97E9\u56FD" },
  { value: "\u65E5\u672C", label: "\u65E5\u672C" },
  { value: "\u4E1C\u5357\u4E9A", label: "\u4E1C\u5357\u4E9A" },
  { value: "\u5176\u4ED6", label: "\u5176\u4ED6" }
];
var INQUIRY_FORM = [
  { key: "customer", label: "\u5BA2\u6237\u540D\u79F0", type: "text", required: true, placeholder: "\u4F8B\u5982\uFF1AHANJIN TRADING" },
  { key: "market", label: "\u76EE\u6807\u5E02\u573A", type: "select", required: true, options: COUNTRY_OPTIONS },
  { key: "product", label: "\u4EA7\u54C1", type: "text", required: true, placeholder: "\u54C1\u540D / \u89C4\u683C / HS \u7F16\u7801" },
  { key: "quantity", label: "\u6570\u91CF", type: "number", required: true, placeholder: "\u4F8B\u5982\uFF1A1200" },
  { key: "unit", label: "\u5355\u4F4D", type: "text", placeholder: "\u7BB1 / \u4EF6 / \u5428" },
  { key: "targetPrice", label: "\u76EE\u6807\u4EF7", type: "text", placeholder: "\u4F8B\u5982\uFF1AUSD 4.80 / \u4EF6" },
  { key: "deadline", label: "\u671F\u671B\u4EA4\u671F", type: "date" }
];
var DOCUMENT_FORM = [
  { key: "invoiceReady", label: "\u5546\u4E1A\u53D1\u7968", type: "select", required: true, options: [
    { value: "ready", label: "\u5DF2\u9F50\u5907" },
    { value: "partial", label: "\u5F85\u8865\u5145" }
  ] },
  { key: "packingReady", label: "\u88C5\u7BB1\u5355", type: "select", required: true, options: [
    { value: "ready", label: "\u5DF2\u9F50\u5907" },
    { value: "partial", label: "\u5F85\u8865\u5145" }
  ] },
  { key: "customsReady", label: "\u62A5\u5173\u59D4\u6258\u4E66", type: "select", required: true, options: [
    { value: "ready", label: "\u5DF2\u9F50\u5907" },
    { value: "partial", label: "\u5F85\u8865\u5145" }
  ] },
  { key: "note", label: "\u5355\u8BC1\u5907\u6CE8", type: "textarea" }
];
function field(key, label2, type, extra = {}) {
  return { key, label: label2, type, ...extra };
}
var EXCLUSIVE_DEFAULT_BRANCHES = [
  {
    id: "approved",
    label: "\u901A\u8FC7",
    field: "decision",
    operator: "equals",
    value: "approved"
  },
  {
    id: "rejected",
    label: "\u9000\u56DE",
    field: "decision",
    operator: "equals",
    value: "rejected",
    isDefault: true
  }
];
var NODE_TYPES = [
  {
    id: "source.manual",
    label: "\u624B\u52A8\u89E6\u53D1",
    category: "source",
    primitive: "event",
    mode: "manual",
    icon: "play",
    accent: "var(--tf-run-await)",
    description: "\u7531\u4F60\u5728\u5DE5\u4F5C\u53F0\u70B9\u51FB\u300C\u8FD0\u884C\u300D\u542F\u52A8\u6D41\u7A0B\u3002",
    defaultTitle: "\u624B\u52A8\u542F\u52A8",
    fields: [
      field("note", "\u542F\u52A8\u8BF4\u660E", "textarea", {
        placeholder: "\u4F8B\u5982\uFF1A\u6536\u5230\u5BA2\u6237\u8BE2\u76D8\u540E\uFF0C\u7531\u4E1A\u52A1\u5458\u624B\u52A8\u53D1\u8D77\u3002"
      })
    ]
  },
  {
    id: "source.schedule",
    label: "\u5B9A\u65F6\u89E6\u53D1",
    category: "source",
    primitive: "event",
    mode: "schedule",
    icon: "clock",
    accent: "var(--tf-run-await)",
    description: "\u6309\u56FA\u5B9A\u95F4\u9694\u81EA\u52A8\u542F\u52A8\uFF1B\u540C\u4E00\u6D41\u7A0B\u540C\u65F6\u53EA\u4F1A\u6709\u4E00\u4E2A\u6D3B\u52A8\u8FD0\u884C\u3002",
    defaultTitle: "\u5B9A\u65F6\u542F\u52A8",
    fields: [
      field("everyMinutes", "\u95F4\u9694\uFF08\u5206\u949F\uFF09", "number", {
        required: true,
        defaultValue: 60,
        min: 1,
        max: 10080,
        help: "\u5BBF\u4E3B\u6BCF 15 \u79D2\u68C0\u67E5\u4E00\u6B21\u5230\u671F\u65F6\u95F4\u3002"
      }),
      field("enabled", "\u542F\u7528\u5B9A\u65F6", "boolean", {
        defaultValue: false,
        help: "\u53EA\u6709\u5728\u53D1\u5E03\u540E\u624D\u4F1A\u6309\u8BA1\u5212\u81EA\u52A8\u542F\u52A8\u3002"
      }),
      field("note", "\u5907\u6CE8", "text")
    ]
  },
  {
    id: "source.event",
    label: "\u5185\u90E8\u4E8B\u4EF6",
    category: "source",
    primitive: "event",
    mode: "event",
    icon: "bolt",
    accent: "var(--tf-run-await)",
    description: "\u7531\u5185\u90E8\u7CFB\u7EDF\u6216 API \u4EE5\u4E8B\u4EF6\u952E\u542F\u52A8\u6D41\u7A0B\u3002",
    defaultTitle: "\u4E8B\u4EF6\u542F\u52A8",
    fields: [
      field("eventKey", "\u4E8B\u4EF6\u952E", "text", {
        required: true,
        defaultValue: "order-created",
        placeholder: "order-created"
      }),
      field("note", "\u8BF4\u660E", "text")
    ]
  },
  {
    id: "source.sample",
    label: "\u793A\u4F8B\u62A5\u4EF7\u6570\u636E",
    category: "source",
    primitive: "event",
    mode: "sample",
    icon: "package",
    accent: "var(--tf-run-await)",
    description: "\u751F\u6210\u4E00\u7EC4\u793A\u4F8B\u8D27\u4EE3\u62A5\u4EF7\uFF0C\u7528\u4E8E\u6F14\u793A\u62E9\u4F18\u4E0E\u53CD\u9988\uFF1B\u53EF\u66FF\u6362\u6210\u6587\u4EF6\u6216\u63A5\u53E3\u4FE1\u6E90\u3002",
    defaultTitle: "\u793A\u4F8B\u62A5\u4EF7\u6570\u636E",
    fields: [
      field("datasetName", "\u6570\u636E\u96C6\u540D\u79F0", "text", { defaultValue: "\u8D27\u4EE3\u62A5\u4EF7\u793A\u4F8B" }),
      field("note", "\u8BF4\u660E", "text")
    ]
  },
  {
    id: "source.file",
    label: "\u6587\u4EF6\u6570\u636E\u6E90",
    category: "source",
    primitive: "event",
    mode: "file",
    icon: "file",
    accent: "var(--tf-run-await)",
    description: "\u4E0A\u4F20 CSV/JSON \u6587\u4EF6\uFF0C\u89E3\u6790\u6210\u53EF\u9884\u89C8\u3001\u53EF\u4E0B\u6E38\u5904\u7406\u7684\u6570\u636E\u96C6\u3002",
    defaultTitle: "\u8BFB\u53D6\u6587\u4EF6",
    fields: [
      field("sourceFile", "\u6570\u636E\u6587\u4EF6", "file", {
        required: true,
        help: "CSV \u6216 JSON\uFF1B\u6587\u4EF6\u4F1A\u4FDD\u5B58\u5230\u672C\u673A\uFF0C\u8FD0\u884C\u65F6\u4E0D\u4F9D\u8D56\u6D4F\u89C8\u5668\u3002"
      }),
      field("format", "\u683C\u5F0F", "select", {
        defaultValue: "auto",
        options: [
          { value: "auto", label: "\u81EA\u52A8\u8BC6\u522B" },
          { value: "csv", label: "CSV" },
          { value: "json", label: "JSON" }
        ]
      }),
      field("delimiter", "CSV \u5206\u9694\u7B26", "text", {
        defaultValue: ",",
        help: "\u652F\u6301 , \u6216 \\t\u3002"
      }),
      field("hasHeader", "\u9996\u884C\u662F\u8868\u5934", "boolean", { defaultValue: true }),
      field("maxRows", "\u6700\u591A\u8BFB\u53D6\u884C\u6570", "number", {
        defaultValue: 5e4,
        min: 1,
        max: 1e5,
        help: "\u8D85\u51FA\u90E8\u5206\u4F1A\u622A\u65AD\uFF0C\u5E76\u5728\u6570\u636E\u96C6\u4E0A\u6807\u8BB0\u3002"
      }),
      field("datasetName", "\u6570\u636E\u96C6\u540D\u79F0", "text", {
        placeholder: "\u9ED8\u8BA4\u4F7F\u7528\u6587\u4EF6\u540D"
      })
    ]
  },
  {
    id: "source.http",
    label: "\u63A5\u53E3\u6570\u636E\u6E90",
    category: "source",
    primitive: "event",
    mode: "http",
    icon: "globe",
    accent: "var(--tf-run-await)",
    description: "\u4ECE HTTP \u63A5\u53E3\u62C9\u53D6 JSON/CSV\uFF0C\u5E76\u8F6C\u6210\u6570\u636E\u96C6\u3002",
    defaultTitle: "\u62C9\u53D6\u63A5\u53E3\u6570\u636E",
    fields: [
      field("url", "\u6570\u636E URL", "text", {
        required: true,
        placeholder: "https://internal.example/data.csv",
        help: "\u652F\u6301 {{config.key}} \u548C {{vars.key}} \u6A21\u677F\u3002"
      }),
      field("format", "\u683C\u5F0F", "select", {
        defaultValue: "auto",
        options: [
          { value: "auto", label: "\u81EA\u52A8\u8BC6\u522B" },
          { value: "csv", label: "CSV" },
          { value: "json", label: "JSON" }
        ]
      }),
      field("delimiter", "CSV \u5206\u9694\u7B26", "text", { defaultValue: "," }),
      field("hasHeader", "\u9996\u884C\u662F\u8868\u5934", "boolean", { defaultValue: true }),
      field("maxRows", "\u6700\u591A\u8BFB\u53D6\u884C\u6570", "number", {
        defaultValue: 5e4,
        min: 1,
        max: 1e5
      }),
      field("timeoutSeconds", "\u8D85\u65F6\uFF08\u79D2\uFF09", "number", {
        defaultValue: 20,
        min: 1,
        max: 120
      }),
      field("datasetName", "\u6570\u636E\u96C6\u540D\u79F0", "text", {
        placeholder: "\u9ED8\u8BA4\u4F7F\u7528\u63A5\u53E3\u6587\u4EF6\u540D"
      })
    ]
  },
  {
    id: "source.dataset",
    label: "\u5DF2\u6709\u6570\u636E\u96C6",
    category: "source",
    primitive: "event",
    mode: "dataset",
    icon: "package",
    accent: "var(--tf-run-await)",
    description: "\u628A\u4E4B\u524D\u751F\u6210\u7684\u6570\u636E\u96C6\u4F5C\u4E3A\u672C\u6B21\u6D41\u7A0B\u7684\u8F93\u5165\u3002",
    defaultTitle: "\u8BFB\u53D6\u6570\u636E\u96C6",
    fields: [
      field("datasetId", "\u6570\u636E\u96C6 ID", "text", {
        required: true,
        placeholder: "ds-..."
      }),
      field("note", "\u8BF4\u660E", "text")
    ]
  },
  {
    id: "control.wait",
    label: "\u7B49\u5F85\u4E8B\u4EF6",
    category: "control",
    primitive: "event",
    mode: "wait",
    icon: "pause",
    accent: "var(--tf-kind-wait)",
    description: "\u6682\u505C\u5728\u5F53\u524D\u8282\u70B9\uFF0C\u7B49\u5916\u90E8\u4E8B\u4EF6\u5230\u8FBE\u540E\u7EE7\u7EED\u3002",
    defaultTitle: "\u7B49\u5F85\u4E8B\u4EF6",
    fields: [
      field("eventKey", "\u4E8B\u4EF6\u952E", "text", {
        required: true,
        defaultValue: "external-update",
        placeholder: "booking-confirmed"
      }),
      field("instructions", "\u7B49\u5F85\u8BF4\u660E", "textarea", {
        placeholder: "\u8BF4\u660E\u5F53\u524D\u5728\u7B49\u5F85\u8C01\u7684\u4EC0\u4E48\u56DE\u4F20\u3002"
      })
    ]
  },
  {
    id: "control.exclusive",
    label: "\u6392\u4ED6\u7F51\u5173",
    category: "control",
    primitive: "router",
    mode: "one",
    icon: "branch",
    accent: "var(--tf-steel)",
    description: "\u8BC4\u4F30\u6761\u4EF6\u540E\u53EA\u8D70\u4E00\u6761\u5206\u652F\uFF1B\u6CA1\u6709\u547D\u4E2D\u65F6\u8D70\u9ED8\u8BA4\u5206\u652F\u3002",
    defaultTitle: "\u6392\u4ED6\u5224\u65AD",
    fields: [
      field("branches", "\u5206\u652F\u6761\u4EF6", "branches", {
        required: true,
        defaultValue: EXCLUSIVE_DEFAULT_BRANCHES,
        help: "\u6309\u987A\u5E8F\u8BC4\u4F30\uFF0C\u53EA\u9009\u62E9\u7B2C\u4E00\u4E2A\u547D\u4E2D\u7684\u5206\u652F\uFF1B\u9ED8\u8BA4\u5206\u652F\u5FC5\u987B\u653E\u5728\u6700\u540E\u3002"
      })
    ]
  },
  {
    id: "control.parallel",
    label: "\u5E76\u884C\u7F51\u5173",
    category: "control",
    primitive: "router",
    mode: "all",
    icon: "parallel",
    accent: "var(--tf-steel)",
    description: "\u4E00\u4E2A\u5165\u53E3\u540C\u65F6\u63A8\u8FDB\u6240\u6709\u5206\u652F\uFF1B\u591A\u4E2A\u5165\u53E3\u65F6\u7B49\u5F85\u5168\u90E8\u5230\u8FBE\u518D\u7EE7\u7EED\u3002",
    defaultTitle: "\u5E76\u884C\u6C47\u805A",
    fields: [
      field("note", "\u5907\u6CE8", "text", {
        placeholder: "\u4F8B\u5982\uFF1A\u62A5\u4EF7\u6BD4\u8F83\u4E0E\u5355\u8BC1\u9884\u68C0\u540C\u65F6\u8FDB\u884C\u3002"
      })
    ]
  },
  {
    id: "control.subflow",
    label: "\u5B50\u6D41\u7A0B",
    category: "control",
    primitive: "call",
    mode: "once",
    icon: "subflow",
    accent: "var(--tf-steel)",
    description: "\u8C03\u7528\u53E6\u4E00\u4E2A\u5DF2\u53D1\u5E03\u6D41\u7A0B\uFF0C\u5E76\u7B49\u5F85\u5B83\u7ED3\u675F\u540E\u7EE7\u7EED\u3002",
    defaultTitle: "\u8C03\u7528\u5B50\u6D41\u7A0B",
    available: false,
    fields: [
      field("workflowId", "\u76EE\u6807\u6D41\u7A0B", "text"),
      field("note", "\u5907\u6CE8", "text")
    ]
  },
  {
    id: "control.foreach",
    label: "ForEach \u5FAA\u73AF",
    category: "control",
    primitive: "call",
    mode: "foreach",
    icon: "repeat",
    accent: "var(--tf-steel)",
    description: "\u5BF9\u5217\u8868\u4E2D\u7684\u6BCF\u4E00\u9879\u6267\u884C\u5B50\u6D41\u7A0B\uFF1Bv1 \u53EA\u652F\u6301\u6709\u754C\u96C6\u5408\u3002",
    defaultTitle: "\u904D\u5386\u6267\u884C",
    available: false,
    fields: [
      field("collection", "\u96C6\u5408\u8868\u8FBE\u5F0F", "text"),
      field("itemKey", "\u5355\u9879\u53D8\u91CF\u540D", "text", { defaultValue: "item" })
    ]
  },
  {
    id: "control.end",
    label: "\u7ED3\u675F",
    category: "control",
    primitive: "end",
    mode: "end",
    icon: "stop",
    accent: "var(--tf-muted)",
    description: "\u7ED3\u675F\u5F53\u524D\u8DEF\u5F84\uFF1B\u6240\u6709\u6D3B\u52A8\u8DEF\u5F84\u7ED3\u675F\u540E\u8FD0\u884C\u5B8C\u6210\u3002",
    defaultTitle: "\u7ED3\u675F",
    fields: [
      field("outcome", "\u7ED3\u679C", "select", {
        defaultValue: "success",
        options: [
          { value: "success", label: "\u6B63\u5E38\u7ED3\u675F" },
          { value: "failure", label: "\u6807\u8BB0\u5931\u8D25" }
        ]
      }),
      field("note", "\u7ED3\u675F\u8BF4\u660E", "text")
    ]
  },
  {
    id: "human.input",
    label: "\u4EBA\u5DE5\u4EFB\u52A1",
    category: "action",
    primitive: "human",
    mode: "input",
    icon: "user",
    accent: "var(--tf-kind-human)",
    description: "\u8FDB\u5165\u4EBA\u5DE5\u6536\u4EF6\u7BB1\uFF0C\u586B\u5199\u8868\u5355\u540E\u7EE7\u7EED\u3002",
    defaultTitle: "\u4EBA\u5DE5\u767B\u8BB0",
    fields: [
      field("instructions", "\u4EFB\u52A1\u8BF4\u660E", "textarea", {
        placeholder: "\u544A\u8BC9\u5904\u7406\u4EBA\u9700\u8981\u6838\u5BF9\u6216\u586B\u5199\u4EC0\u4E48\u3002"
      }),
      field("formFields", "\u8868\u5355\u5B57\u6BB5", "form"),
      field("noteLabel", "\u5907\u6CE8\u6807\u7B7E", "text", { defaultValue: "\u8865\u5145\u8BF4\u660E" })
    ]
  },
  {
    id: "human.approval",
    label: "\u4EBA\u5DE5\u5BA1\u6279",
    category: "action",
    primitive: "human",
    mode: "approval",
    icon: "check",
    accent: "var(--tf-kind-human)",
    description: "\u8FDB\u5165\u4EBA\u5DE5\u6536\u4EF6\u7BB1\uFF0C\u901A\u8FC7\u6216\u9000\u56DE\uFF0C\u5E76\u8F93\u51FA decision\u3002",
    defaultTitle: "\u4EBA\u5DE5\u5BA1\u6279",
    fields: [
      field("instructions", "\u5BA1\u6279\u8BF4\u660E", "textarea", {
        placeholder: "\u8BF4\u660E\u5BA1\u6279\u4F9D\u636E\u3001\u9608\u503C\u6216\u9700\u8981\u91CD\u70B9\u6838\u5BF9\u7684\u5185\u5BB9\u3002"
      }),
      field("approveLabel", "\u901A\u8FC7\u6309\u94AE", "text", { defaultValue: "\u901A\u8FC7" }),
      field("rejectLabel", "\u9000\u56DE\u6309\u94AE", "text", { defaultValue: "\u9000\u56DE" })
    ]
  },
  {
    id: "agent.task",
    label: "Agent \u6267\u884C",
    category: "action",
    primitive: "agent",
    mode: "task",
    icon: "spark",
    accent: "var(--tf-kind-agent)",
    description: "\u7531 Agent \u5904\u7406\u4E00\u4E2A\u4EFB\u52A1\uFF1B\u5F53\u524D\u7248\u672C\u4F7F\u7528\u672C\u5730\u6A21\u62DF\u9002\u914D\u5668\u3002",
    defaultTitle: "Agent \u4EFB\u52A1",
    fields: [
      field("prompt", "\u4EFB\u52A1\u63D0\u793A\u8BCD", "textarea", {
        required: true,
        placeholder: "\u63CF\u8FF0 Agent \u8981\u505A\u4EC0\u4E48\u3001\u8F93\u51FA\u4EC0\u4E48\u3002"
      }),
      field("note", "\u5907\u6CE8", "text")
    ]
  },
  {
    id: "action.log",
    label: "\u8BB0\u5F55\u52A8\u4F5C",
    category: "action",
    primitive: "action",
    mode: "log",
    icon: "zap",
    accent: "var(--tf-kind-auto)",
    description: "\u5411\u8FD0\u884C\u65E5\u5FD7\u5199\u5165\u4E00\u6761\u8BB0\u5F55\uFF0C\u4E0D\u4EA7\u751F\u5916\u90E8\u526F\u4F5C\u7528\u3002",
    defaultTitle: "\u8BB0\u5F55",
    fields: [
      field("message", "\u65E5\u5FD7\u5185\u5BB9", "text", {
        required: true,
        placeholder: "\u4F8B\u5982\uFF1A\u5DF2\u751F\u6210\u51FA\u8FD0\u8BA1\u5212\u3002"
      }),
      field("level", "\u7EA7\u522B", "select", {
        defaultValue: "info",
        options: [
          { value: "info", label: "\u4FE1\u606F" },
          { value: "warn", label: "\u63D0\u9192" }
        ]
      })
    ]
  },
  {
    id: "action.http",
    label: "HTTP \u52A8\u4F5C",
    category: "action",
    primitive: "action",
    mode: "http",
    icon: "globe",
    accent: "var(--tf-kind-auto)",
    description: "\u53D1\u9001\u4E00\u6B21 HTTP \u8BF7\u6C42\uFF1B\u9ED8\u8BA4\u8BD5\u8FD0\u884C\uFF0C\u4E0D\u4EA7\u751F\u5916\u90E8\u8C03\u7528\u3002",
    defaultTitle: "HTTP \u52A8\u4F5C",
    fields: [
      field("method", "\u65B9\u6CD5", "select", {
        defaultValue: "POST",
        options: [
          { value: "GET", label: "GET" },
          { value: "POST", label: "POST" },
          { value: "PUT", label: "PUT" },
          { value: "PATCH", label: "PATCH" },
          { value: "DELETE", label: "DELETE" }
        ]
      }),
      field("url", "URL", "text", {
        required: true,
        placeholder: "https://internal.example/api",
        help: "\u652F\u6301 {{config.key}} / {{vars.key}} \u6A21\u677F\u3002"
      }),
      field("body", "\u8BF7\u6C42\u4F53\uFF08JSON\uFF09", "textarea"),
      field("dryRun", "\u8BD5\u8FD0\u884C", "boolean", {
        defaultValue: true,
        help: "\u5173\u95ED\u540E\u624D\u4F1A\u771F\u6B63\u53D1\u9001\u8BF7\u6C42\u3002"
      }),
      field("timeoutSeconds", "\u8D85\u65F6\uFF08\u79D2\uFF09", "number", { defaultValue: 15, min: 1, max: 120 })
    ]
  },
  {
    id: "action.set",
    label: "\u8BBE\u7F6E\u53D8\u91CF",
    category: "action",
    primitive: "action",
    mode: "set",
    icon: "zap",
    accent: "var(--tf-kind-auto)",
    description: "\u628A\u6A21\u677F\u7ED3\u679C\u5199\u5165\u8FD0\u884C\u53D8\u91CF\uFF0C\u4F9B\u540E\u7EED\u8282\u70B9\u5F15\u7528\u3002",
    defaultTitle: "\u8BBE\u7F6E\u53D8\u91CF",
    fields: [
      field("name", "\u53D8\u91CF\u540D", "text", {
        required: true,
        placeholder: "customerCode"
      }),
      field("value", "\u503C/\u6A21\u677F", "textarea", {
        required: true,
        placeholder: "{{config.defaultMarket}} / {{input.customer}}"
      })
    ]
  },
  {
    id: "action.export",
    label: "\u5BFC\u51FA\u6570\u636E\u96C6",
    category: "action",
    primitive: "action",
    mode: "export",
    icon: "package",
    accent: "var(--tf-kind-auto)",
    description: "\u628A\u4E0A\u6E38\u6570\u636E\u96C6\u5BFC\u51FA\u4E3A CSV/JSON \u56FA\u5B9A\u4EA7\u7269\u3002",
    defaultTitle: "\u5BFC\u51FA\u6570\u636E",
    fields: [
      field("format", "\u683C\u5F0F", "select", {
        defaultValue: "csv",
        options: [
          { value: "csv", label: "CSV" },
          { value: "json", label: "JSON" }
        ]
      }),
      field("fileName", "\u6587\u4EF6\u540D", "text", {
        defaultValue: "dataset.csv",
        placeholder: "customers.csv"
      })
    ]
  },
  {
    id: "action.optimize",
    label: "\u7269\u6D41\u65B9\u6848\u62E9\u4F18",
    category: "action",
    primitive: "action",
    mode: "optimize",
    icon: "branch",
    accent: "var(--tf-kind-auto)",
    description: "\u6309\u6210\u672C\u3001\u65F6\u6548\u3001\u53EF\u9760\u6027\u6743\u91CD\uFF0C\u4ECE\u62A5\u4EF7\u6570\u636E\u96C6\u4E2D\u9009\u51FA\u6027\u4EF7\u6BD4\u6700\u9AD8\u7684\u65B9\u6848\u3002",
    defaultTitle: "\u7269\u6D41\u65B9\u6848\u62E9\u4F18",
    fields: [
      field("costWeight", "\u6210\u672C\u6743\u91CD", "number", { defaultValue: 0.5, min: 0, max: 1 }),
      field("transitWeight", "\u65F6\u6548\u6743\u91CD", "number", { defaultValue: 0.3, min: 0, max: 1 }),
      field("reliabilityWeight", "\u53EF\u9760\u6027\u6743\u91CD", "number", { defaultValue: 0.2, min: 0, max: 1 })
    ]
  },
  {
    id: "action.recheck",
    label: "\u6700\u4F18\u6027\u590D\u6838",
    category: "action",
    primitive: "action",
    mode: "recheck",
    icon: "search",
    accent: "var(--tf-kind-auto)",
    description: "\u4FE1\u606F\u53D8\u52A8\u540E\u91CD\u65B0\u8BC4\u5206\uFF0C\u53CD\u9988\u5F53\u524D\u65B9\u6848\u662F\u5426\u4ECD\u662F\u6700\u4F18\u3002",
    defaultTitle: "\u590D\u6838\u6700\u4F18\u65B9\u6848",
    fields: [
      field("simulateChange", "\u6A21\u62DF\u4FE1\u606F\u53D8\u52A8", "boolean", {
        defaultValue: false,
        help: "\u5F00\u542F\u540E\u4F1A\u5BF9\u975E\u5F53\u524D\u65B9\u6848\u6A21\u62DF\u964D\u4EF7\uFF0C\u7528\u4E8E\u6F14\u793A\u53CD\u9988\u5206\u652F\u3002"
      }),
      field("changePercent", "\u6A21\u62DF\u964D\u4EF7\u5E45\u5EA6\uFF08%\uFF09", "number", {
        defaultValue: 12,
        min: 0,
        max: 80
      })
    ]
  },
  {
    id: "trade.review",
    label: "\u5916\u8D38\xB7\u7269\u6D41\u590D\u76D8",
    category: "action",
    primitive: "human",
    mode: "input",
    icon: "check",
    accent: "var(--tf-kind-human)",
    description: "\u7269\u6D41\u7ED3\u675F\u540E\u767B\u8BB0\u5B9E\u9645\u8D39\u7528\u3001\u65F6\u6548\u548C\u5F02\u5E38\uFF0C\u5F62\u6210\u590D\u76D8\u8BB0\u5F55\u3002",
    defaultTitle: "\u7269\u6D41\u590D\u76D8",
    trade: true,
    fields: [
      field("instructions", "\u4EFB\u52A1\u8BF4\u660E", "textarea", {
        defaultValue: "\u8BB0\u5F55\u672C\u6B21\u7269\u6D41\u7684\u5B9E\u9645\u8D39\u7528\u3001\u65F6\u6548\u3001\u5F02\u5E38\u4E0E\u627F\u8FD0\u4EBA\u8868\u73B0\uFF0C\u4F5C\u4E3A\u4E0B\u6B21\u62E9\u4F18\u4F9D\u636E\u3002"
      }),
      field("formFields", "\u8868\u5355\u5B57\u6BB5", "form", {
        defaultValue: [
          { key: "actualFreight", label: "\u5B9E\u9645\u6D77\u8FD0\u8D39", type: "text", required: true },
          { key: "actualTransitDays", label: "\u5B9E\u9645\u8FD0\u8F93\u5929\u6570", type: "number", required: true },
          { key: "delayReason", label: "\u5EF6\u8BEF/\u5F02\u5E38\u539F\u56E0", type: "textarea" },
          { key: "carrierRating", label: "\u627F\u8FD0\u4EBA\u8BC4\u5206", type: "select", options: [
            { value: "A", label: "A \xB7 \u4F18\u79C0" },
            { value: "B", label: "B \xB7 \u6B63\u5E38" },
            { value: "C", label: "C \xB7 \u9700\u6539\u8FDB" }
          ] },
          { key: "reviewNotes", label: "\u590D\u76D8\u5907\u6CE8", type: "textarea" }
        ]
      }),
      field("noteLabel", "\u5907\u6CE8\u6807\u7B7E", "text", { defaultValue: "\u590D\u76D8\u5907\u6CE8" })
    ]
  },
  {
    id: "trade.booking",
    label: "\u5916\u8D38\xB7\u8BA2\u8231\u786E\u8BA4",
    category: "control",
    primitive: "event",
    mode: "wait",
    icon: "package",
    accent: "var(--tf-kind-wait)",
    description: "\u7B49\u5F85\u8D27\u4EE3\u6216\u627F\u8FD0\u4EBA\u56DE\u4F20\u8BA2\u8231\u786E\u8BA4\uFF08S/O \u53F7\uFF09\u540E\u7EE7\u7EED\u3002",
    defaultTitle: "\u7B49\u5F85\u8BA2\u8231\u786E\u8BA4",
    trade: true,
    fields: [
      field("eventKey", "\u786E\u8BA4\u4E8B\u4EF6\u952E", "text", {
        required: true,
        defaultValue: "booking-confirmed"
      }),
      field("instructions", "\u7B49\u5F85\u8BF4\u660E", "textarea", {
        defaultValue: "\u7B49\u5F85\u8D27\u4EE3\u6216\u627F\u8FD0\u4EBA\u56DE\u4F20\u8BA2\u8231\u786E\u8BA4\uFF08S/O \u53F7\uFF09\u3002\u53EF\u5728\u8FD0\u884C\u9762\u677F\u6A21\u62DF\u4E8B\u4EF6\u5230\u8FBE\u3002"
      })
    ]
  },
  {
    id: "trade.tracking",
    label: "\u5916\u8D38\xB7\u8239\u4F4D\u8FFD\u8E2A",
    category: "control",
    primitive: "event",
    mode: "wait",
    icon: "ship",
    accent: "var(--tf-kind-wait)",
    description: "\u7B49\u5F85\u627F\u8FD0\u4EBA\u7CFB\u7EDF\u56DE\u4F20\u8239\u4F4D\u4E8B\u4EF6\uFF0C\u4E0D\u731C\u6D4B\u822A\u7EBF\u4E0E\u72B6\u6001\u3002",
    defaultTitle: "\u7B49\u5F85\u8239\u4F4D\u56DE\u4F20",
    trade: true,
    fields: [
      field("eventKey", "\u8239\u4F4D\u4E8B\u4EF6\u952E", "text", {
        required: true,
        defaultValue: "tracking-update"
      }),
      field("instructions", "\u7B49\u5F85\u8BF4\u660E", "textarea", {
        defaultValue: "\u63A5\u5165\u627F\u8FD0\u4EBA\u5185\u90E8\u7CFB\u7EDF\u540E\uFF0C\u7531\u722C\u866B\u6216\u63A5\u53E3\u56DE\u4F20\u8239\u4F4D\uFF1B\u672A\u56DE\u4F20\u65F6\u4E0D\u663E\u793A\u63A8\u6D4B\u72B6\u6001\u3002"
      })
    ]
  },
  {
    id: "trade.inquiry",
    label: "\u5916\u8D38\xB7\u8BE2\u76D8\u767B\u8BB0",
    category: "action",
    primitive: "human",
    mode: "input",
    icon: "file",
    accent: "var(--tf-kind-human)",
    description: "\u628A\u5BA2\u6237\u8BE2\u76D8\u767B\u8BB0\u4E3A\u7ED3\u6784\u5316\u8BB0\u5F55\uFF0C\u4F9B\u540E\u7EED\u62A5\u4EF7\u4E0E\u5355\u8BC1\u4F7F\u7528\u3002",
    defaultTitle: "\u8BE2\u76D8\u767B\u8BB0",
    trade: true,
    fields: [
      field("instructions", "\u4EFB\u52A1\u8BF4\u660E", "textarea", {
        defaultValue: "\u6838\u5BF9\u5BA2\u6237\u8BE2\u76D8\uFF0C\u767B\u8BB0\u4EA7\u54C1\u3001\u6570\u91CF\u3001\u76EE\u6807\u4EF7\u4E0E\u4EA4\u671F\u3002"
      }),
      field("formFields", "\u8868\u5355\u5B57\u6BB5", "form", {
        defaultValue: INQUIRY_FORM
      }),
      field("noteLabel", "\u5907\u6CE8\u6807\u7B7E", "text", { defaultValue: "\u8BE2\u76D8\u5907\u6CE8" })
    ]
  },
  {
    id: "trade.quote",
    label: "\u5916\u8D38\xB7\u62A5\u4EF7\u6BD4\u8F83",
    category: "action",
    primitive: "agent",
    mode: "quote",
    icon: "spark",
    accent: "var(--tf-kind-agent)",
    description: "\u6C47\u603B\u8D27\u4EE3\u62A5\u4EF7\u5E76\u7ED9\u51FA\u63A8\u8350\uFF1B\u5F53\u524D\u7528\u6A21\u62DF\u6570\u636E\u6F14\u793A\u3002",
    defaultTitle: "\u8D27\u4EE3\u62A5\u4EF7\u6BD4\u8F83",
    trade: true,
    fields: [
      field("prompt", "\u6BD4\u8F83\u8981\u6C42", "textarea", {
        defaultValue: "\u6839\u636E\u8BE2\u76D8\u6570\u91CF\u4E0E\u4EA4\u671F\uFF0C\u6BD4\u8F83\u4E09\u5BB6\u8D27\u4EE3\u7684\u6D77\u8FD0\u62A5\u4EF7\u3001\u65F6\u6548\u4E0E\u9644\u52A0\u8D39\uFF0C\u8F93\u51FA\u63A8\u8350\u65B9\u6848\u3002"
      }),
      field("candidateCount", "\u5019\u9009\u8D27\u4EE3\u6570", "number", { defaultValue: 3, min: 2, max: 5 })
    ]
  },
  {
    id: "trade.approval",
    label: "\u5916\u8D38\xB7\u62A5\u4EF7\u5BA1\u6279",
    category: "action",
    primitive: "human",
    mode: "approval",
    icon: "check",
    accent: "var(--tf-kind-human)",
    description: "\u7531\u4E1A\u52A1\u8D1F\u8D23\u4EBA\u5BA1\u6279\u62A5\u4EF7\u4E0E\u8D27\u4EE3\u65B9\u6848\uFF0C\u8F93\u51FA\u901A\u8FC7\u6216\u9000\u56DE\u3002",
    defaultTitle: "\u62A5\u4EF7\u5BA1\u6279",
    trade: true,
    fields: [
      field("instructions", "\u5BA1\u6279\u8BF4\u660E", "textarea", {
        defaultValue: "\u6838\u5BF9\u62A5\u4EF7\u6BDB\u5229\u3001\u6D77\u8FD0\u8D39\u4E0E\u4EA4\u671F\u3002\u901A\u8FC7\u540E\u8FDB\u5165\u8BA2\u8231\uFF1B\u9000\u56DE\u5219\u8F6C\u5F02\u5E38\u5904\u7406\u3002"
      }),
      field("approveLabel", "\u901A\u8FC7\u6309\u94AE", "text", { defaultValue: "\u6279\u51C6\u62A5\u4EF7" }),
      field("rejectLabel", "\u9000\u56DE\u6309\u94AE", "text", { defaultValue: "\u9000\u56DE\u4FEE\u6539" })
    ]
  },
  {
    id: "trade.documents",
    label: "\u5916\u8D38\xB7\u5355\u8BC1\u6536\u96C6",
    category: "action",
    primitive: "human",
    mode: "input",
    icon: "file",
    accent: "var(--tf-kind-human)",
    description: "\u767B\u8BB0\u5546\u4E1A\u53D1\u7968\u3001\u88C5\u7BB1\u5355\u4E0E\u62A5\u5173\u59D4\u6258\u4E66\u7684\u9F50\u5907\u60C5\u51B5\u3002",
    defaultTitle: "\u5355\u8BC1\u6536\u96C6",
    trade: true,
    fields: [
      field("instructions", "\u4EFB\u52A1\u8BF4\u660E", "textarea", {
        defaultValue: "\u6838\u5BF9\u8BA2\u8231\u524D\u5355\u8BC1\u662F\u5426\u9F50\u5907\uFF0C\u5E76\u8BB0\u5F55\u7F3A\u5931\u9879\u3002"
      }),
      field("formFields", "\u8868\u5355\u5B57\u6BB5", "form", {
        defaultValue: DOCUMENT_FORM
      }),
      field("noteLabel", "\u5907\u6CE8\u6807\u7B7E", "text", { defaultValue: "\u5355\u8BC1\u5907\u6CE8" })
    ]
  },
  {
    id: "trade.shipment",
    label: "\u5916\u8D38\xB7\u51FA\u8FD0\u767B\u8BB0",
    category: "action",
    primitive: "action",
    mode: "log",
    icon: "ship",
    accent: "var(--tf-kind-auto)",
    description: "\u5199\u5165\u51FA\u8FD0\u767B\u8BB0\u65E5\u5FD7\uFF1B\u771F\u5B9E\u8231\u5355\u4E0E\u627F\u8FD0\u4EBA\u56DE\u5199\u9700\u53E6\u884C\u63A5\u5165\u3002",
    defaultTitle: "\u51FA\u8FD0\u767B\u8BB0",
    trade: true,
    fields: [
      field("message", "\u767B\u8BB0\u5185\u5BB9", "text", {
        required: true,
        defaultValue: "\u51FA\u8FD0\u767B\u8BB0\u5DF2\u5199\u5165\u8FD0\u884C\u65E5\u5FD7\uFF1B\u771F\u5B9E\u8BA2\u8231\u4E0E\u8231\u5355\u56DE\u5199\u9700\u63A5\u5165\u627F\u8FD0\u4EBA\u7CFB\u7EDF\u3002"
      }),
      field("level", "\u7EA7\u522B", "select", {
        defaultValue: "info",
        options: [
          { value: "info", label: "\u4FE1\u606F" },
          { value: "warn", label: "\u63D0\u9192" }
        ]
      })
    ]
  },
  {
    id: "trade.exception",
    label: "\u5916\u8D38\xB7\u5F02\u5E38\u5904\u7406",
    category: "action",
    primitive: "human",
    mode: "input",
    icon: "alert",
    accent: "var(--tf-kind-human)",
    description: "\u62A5\u4EF7\u88AB\u9000\u56DE\u540E\uFF0C\u7531\u4E1A\u52A1\u5458\u8BB0\u5F55\u539F\u56E0\u4E0E\u4E0B\u4E00\u6B65\u5904\u7406\u3002",
    defaultTitle: "\u5F02\u5E38\u5904\u7406",
    trade: true,
    fields: [
      field("instructions", "\u4EFB\u52A1\u8BF4\u660E", "textarea", {
        defaultValue: "\u8BB0\u5F55\u9000\u56DE\u539F\u56E0\uFF0C\u8865\u5145\u6216\u8C03\u6574\u62A5\u4EF7\u540E\u518D\u51B3\u5B9A\u662F\u5426\u91CD\u65B0\u63D0\u4EA4\u3002"
      }),
      field("formFields", "\u8868\u5355\u5B57\u6BB5", "form", {
        defaultValue: [
          { key: "reason", label: "\u9000\u56DE\u539F\u56E0", type: "textarea", required: true },
          { key: "nextAction", label: "\u4E0B\u4E00\u6B65", type: "text", required: true }
        ]
      }),
      field("noteLabel", "\u5907\u6CE8\u6807\u7B7E", "text", { defaultValue: "\u5904\u7406\u5907\u6CE8" })
    ]
  }
];
var TYPE_MAP = new Map(NODE_TYPES.map((type) => [type.id, type]));
var LEGACY_TYPE_ALIASES = {
  "trigger.manual": "source.manual",
  "trigger.schedule": "source.schedule",
  "trigger.event": "source.event"
};
function findNodeType(typeId) {
  return TYPE_MAP.get(typeId) ?? TYPE_MAP.get(LEGACY_TYPE_ALIASES[typeId] ?? "");
}
function cloneDefault(value2) {
  if (value2 === void 0) return void 0;
  return JSON.parse(JSON.stringify(value2));
}
function defaultFieldsFor(type) {
  const fields = {};
  for (const definition of type.fields) {
    if (definition.defaultValue !== void 0) {
      fields[definition.key] = cloneDefault(definition.defaultValue);
      continue;
    }
    switch (definition.type) {
      case "number":
        fields[definition.key] = definition.min ?? 0;
        break;
      case "boolean":
        fields[definition.key] = false;
        break;
      case "select":
        fields[definition.key] = definition.options?.[0]?.value ?? "";
        break;
      case "file":
        fields[definition.key] = null;
        break;
      case "form":
      case "branches":
        fields[definition.key] = [];
        break;
      default:
        fields[definition.key] = "";
    }
  }
  return fields;
}
function createNode(typeId, id2, position, options = {}) {
  const type = findNodeType(typeId);
  if (type === void 0) throw new Error(`unknown node type: ${typeId}`);
  return {
    id: id2,
    typeId,
    title: options.title?.trim() || type.defaultTitle,
    description: options.description ?? "",
    position: { x: Math.round(position.x), y: Math.round(position.y) },
    fields: {
      ...defaultFieldsFor(type),
      ...options.fields ?? {}
    }
  };
}
function nodeTypeOf(node) {
  if (node.tool !== void 0) return toolNodeType(node.tool);
  return findNodeType(node.typeId);
}
function branchPortId(branchId) {
  return `branch:${branchId}`;
}
function portsForNode(node) {
  const type = nodeTypeOf(node);
  if (type === void 0) return { inputs: [], outputs: [] };
  const inputs = type.category === "source" ? [] : [{ id: "in", label: "\u8FDB\u5165", kind: "in" }];
  if (type.primitive === "end") return { inputs, outputs: [] };
  if (type.id === "control.exclusive") {
    const branches = parseBranches(node.fields.branches);
    return {
      inputs,
      outputs: branches.map((branch) => ({
        id: branchPortId(branch.id),
        label: branch.label,
        kind: "out"
      }))
    };
  }
  return { inputs, outputs: [{ id: "out", label: "\u4E0B\u4E00\u6B65", kind: "out" }] };
}
function summarizeNode(node) {
  const type = nodeTypeOf(node);
  if (type === void 0) return "\u672A\u77E5\u8282\u70B9";
  const fields = node.fields;
  switch (type.id) {
    case "source.manual":
    case "trigger.manual":
      return "\u7531\u4F60\u624B\u52A8\u542F\u52A8";
    case "source.schedule":
    case "trigger.schedule": {
      const minutes = Number(fields.everyMinutes);
      const enabled = fields.enabled === true;
      return `\u6BCF ${Number.isFinite(minutes) && minutes > 0 ? minutes : 60} \u5206\u949F${enabled ? "" : " \xB7 \u672A\u542F\u7528"}`;
    }
    case "source.event":
    case "trigger.event":
      return `\u4E8B\u4EF6\u300C${String(fields.eventKey ?? "") || "\u672A\u8BBE\u7F6E"}\u300D`;
    case "source.sample":
      return "\u793A\u4F8B\u8D27\u4EE3\u62A5\u4EF7\u6570\u636E";
    case "source.file": {
      const file = fields.sourceFile;
      return typeof file?.fileName === "string" && file.fileName !== "" ? `\u6587\u4EF6\uFF1A${file.fileName}` : "\u5C1A\u672A\u9009\u62E9\u6587\u4EF6";
    }
    case "source.http":
      return `\u62C9\u53D6 ${String(fields.url ?? "") || "\u672A\u8BBE\u7F6E URL"}`;
    case "source.dataset":
      return `\u6570\u636E\u96C6 ${String(fields.datasetId ?? "") || "\u672A\u9009\u62E9"}`;
    case "control.wait":
    case "trade.booking":
    case "trade.tracking":
      return `\u7B49\u5F85\u300C${String(fields.eventKey ?? "") || "\u672A\u8BBE\u7F6E"}\u300D`;
    case "control.exclusive": {
      const branches = parseBranches(fields.branches);
      return `${branches.length} \u6761\u5206\u652F \xB7 \u53EA\u8D70\u4E00\u6761`;
    }
    case "control.parallel":
      return "\u6240\u6709\u5206\u652F\u5E76\u884C\u63A8\u8FDB";
    case "control.subflow":
    case "control.foreach":
      return "\u4E0B\u4E00\u9636\u6BB5\u5F00\u653E";
    case "control.end":
      return fields.outcome === "failure" ? "\u6807\u8BB0\u5931\u8D25\u5E76\u7ED3\u675F" : "\u6B63\u5E38\u7ED3\u675F";
    case "human.input":
    case "trade.inquiry":
    case "trade.documents":
    case "trade.exception": {
      const form = parseFormFields(fields.formFields);
      return form.length > 0 ? `${form.length} \u9879\u8868\u5355 \xB7 \u7B49\u5F85\u4EBA\u5DE5` : "\u7B49\u5F85\u4EBA\u5DE5\u586B\u5199";
    }
    case "human.approval":
    case "trade.approval":
      return "\u7B49\u5F85\u4EBA\u5DE5\u901A\u8FC7\u6216\u9000\u56DE";
    case "agent.task":
    case "trade.quote": {
      const prompt = typeof fields.prompt === "string" ? fields.prompt.trim() : "";
      return prompt === "" ? "Agent \u4EFB\u52A1" : prompt.slice(0, 46) + (prompt.length > 46 ? "\u2026" : "");
    }
    case "action.log":
    case "trade.shipment": {
      const message = typeof fields.message === "string" ? fields.message.trim() : "";
      return message === "" ? "\u5199\u5165\u8FD0\u884C\u65E5\u5FD7" : message.slice(0, 46) + (message.length > 46 ? "\u2026" : "");
    }
    case "action.optimize":
      return "\u6309\u6210\u672C/\u65F6\u6548/\u53EF\u9760\u6027\u62E9\u4F18";
    case "action.recheck":
      return fields.simulateChange === true ? "\u6A21\u62DF\u4FE1\u606F\u53D8\u52A8\u5E76\u590D\u6838" : "\u590D\u6838\u5F53\u524D\u6700\u4F18\u65B9\u6848";
    case "trade.review":
      return "\u7269\u6D41\u590D\u76D8\u767B\u8BB0";
    case "action.set":
      return `\u8BBE\u7F6E\u53D8\u91CF ${String(fields.name ?? "")} = ${String(fields.value ?? "").slice(0, 40)}`;
    case "action.export":
      return `\u5BFC\u51FA ${String(fields.format ?? "csv").toUpperCase()}\uFF1A${String(fields.fileName ?? "dataset")}`;
    case "action.http": {
      const method = String(fields.method ?? "GET");
      const url = String(fields.url ?? "").trim();
      return `${method} ${url || "\u672A\u586B\u5199 URL"}${fields.dryRun === true ? " \xB7 \u8BD5\u8FD0\u884C" : ""}`;
    }
    default:
      return type.description;
  }
}
function layoutNodesStructured(nodes, edges) {
  const index2 = new Map(nodes.map((node, position) => [node.id, position]));
  const incoming = new Map(nodes.map((node) => [node.id, []]));
  const outgoing = new Map(nodes.map((node) => [node.id, []]));
  for (const edge of edges) {
    if (!incoming.has(edge.to) || !outgoing.has(edge.from)) continue;
    incoming.get(edge.to)?.push(edge.from);
    outgoing.get(edge.from)?.push(edge.to);
  }
  const indegree = new Map(nodes.map((node) => [node.id, incoming.get(node.id)?.length ?? 0]));
  const queue = nodes.filter((node) => (indegree.get(node.id) ?? 0) === 0).map((node) => node.id);
  const order = [];
  while (queue.length > 0) {
    queue.sort((left, right) => (index2.get(left) ?? 0) - (index2.get(right) ?? 0));
    const id2 = queue.shift();
    order.push(id2);
    for (const next of outgoing.get(id2) ?? []) {
      const remaining = (indegree.get(next) ?? 0) - 1;
      indegree.set(next, remaining);
      if (remaining === 0) queue.push(next);
    }
  }
  for (const node of nodes) {
    if (!order.includes(node.id)) order.push(node.id);
  }
  const rank = /* @__PURE__ */ new Map();
  for (const id2 of order) {
    const predecessors = incoming.get(id2) ?? [];
    rank.set(id2, predecessors.length === 0 ? 0 : Math.max(...predecessors.map((previous) => rank.get(previous) ?? 0)) + 1);
  }
  const groups = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    const level = rank.get(node.id) ?? 0;
    const group = groups.get(level) ?? [];
    group.push(node);
    groups.set(level, group);
  }
  for (const group of groups.values()) {
    group.sort((left, right) => {
      const leftBarycenter = averagePredecessorIndex(left.id, incoming, index2);
      const rightBarycenter = averagePredecessorIndex(right.id, incoming, index2);
      return leftBarycenter - rightBarycenter || (index2.get(left.id) ?? 0) - (index2.get(right.id) ?? 0);
    });
  }
  const maxRank = Math.max(0, ...groups.keys());
  const maxCount = Math.max(1, ...[...groups.values()].map((group) => group.length));
  const columnGap = 300;
  const branchGap = 170;
  const padding = 80;
  const centerY = padding + (maxCount - 1) * branchGap / 2;
  const positions = /* @__PURE__ */ new Map();
  for (let level = 0; level <= maxRank; level += 1) {
    const group = groups.get(level) ?? [];
    const stackHeight = (group.length - 1) * branchGap;
    group.forEach((node, stackIndex) => {
      positions.set(node.id, {
        x: level * columnGap,
        y: Math.round(centerY - stackHeight / 2 + stackIndex * branchGap)
      });
    });
  }
  return nodes.map((node) => ({
    ...node,
    position: positions.get(node.id) ?? node.position
  }));
}
function averagePredecessorIndex(id2, incoming, index2) {
  const predecessors = incoming.get(id2) ?? [];
  if (predecessors.length === 0) return -1;
  return predecessors.reduce((sum, previous) => sum + (index2.get(previous) ?? 0), 0) / predecessors.length;
}

// src/shared/studio-validate.ts
function label(node, id2) {
  return node?.title || id2;
}
function findDefaultTrigger(nodes) {
  const triggers = nodes.filter((node) => nodeTypeOf(node)?.category === "source");
  return triggers.find((node) => nodeTypeOf(node)?.mode === "manual") ?? triggers[0];
}
function findTrigger(nodes, requestedId) {
  if (requestedId === void 0) return findDefaultTrigger(nodes);
  return nodes.find((node) => node.id === requestedId && nodeTypeOf(node)?.category === "source");
}
function validateRunnableGraph(nodes, edges, requestedTriggerId) {
  const errors = [];
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const trigger = findTrigger(nodes, requestedTriggerId);
  if (trigger === void 0) {
    errors.push(requestedTriggerId === void 0 ? "\u6D41\u7A0B\u7F3A\u5C11\u4FE1\u6E90\u8282\u70B9" : "\u6307\u5B9A\u7684\u4FE1\u6E90\u8282\u70B9\u4E0D\u5B58\u5728");
  }
  if (!nodes.some((node) => nodeTypeOf(node)?.primitive === "end")) {
    errors.push("\u6D41\u7A0B\u7F3A\u5C11\u7ED3\u675F\u8282\u70B9");
  }
  const incoming = /* @__PURE__ */ new Map();
  const outgoing = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    incoming.set(node.id, []);
    outgoing.set(node.id, []);
  }
  for (const edge of edges) {
    if (!byId.has(edge.from) || !byId.has(edge.to)) {
      errors.push(`\u8FDE\u7EBF ${edge.id} \u6307\u5411\u4E0D\u5B58\u5728\u7684\u8282\u70B9`);
      continue;
    }
    incoming.get(edge.to)?.push(edge);
    outgoing.get(edge.from)?.push(edge);
  }
  for (const node of nodes) {
    const type = nodeTypeOf(node);
    if (type === void 0) {
      errors.push(`\u8282\u70B9\u300C${node.title}\u300D\u7684\u7C7B\u578B\u4E0D\u5B58\u5728`);
      continue;
    }
    const inCount = incoming.get(node.id)?.length ?? 0;
    const outCount = outgoing.get(node.id)?.length ?? 0;
    if (type.category === "source") {
      if (inCount > 0) errors.push(`\u4FE1\u6E90\u8282\u70B9\u300C${label(node, node.id)}\u300D\u4E0D\u80FD\u6709\u5165\u7EBF`);
      if (outCount !== 1) errors.push(`\u4FE1\u6E90\u8282\u70B9\u300C${label(node, node.id)}\u300D\u9700\u8981\u4E14\u53EA\u80FD\u6709\u4E00\u6761\u51FA\u7EBF`);
    } else if (type.primitive === "end") {
      if (outCount > 0) errors.push(`\u7ED3\u675F\u8282\u70B9\u300C${label(node, node.id)}\u300D\u4E0D\u80FD\u6709\u51FA\u7EBF`);
      if (inCount !== 1) errors.push(`\u7ED3\u675F\u8282\u70B9\u300C${label(node, node.id)}\u300D\u9700\u8981\u4E14\u53EA\u80FD\u6709\u4E00\u6761\u5165\u7EBF`);
    } else {
      if (outCount === 0) errors.push(`\u8282\u70B9\u300C${label(node, node.id)}\u300D\u6CA1\u6709\u51FA\u7EBF\uFF0C\u6D41\u7A0B\u4F1A\u4E2D\u65AD`);
      if (type.id === "control.parallel") {
        if (inCount === 0) errors.push(`\u5E76\u884C\u7F51\u5173\u300C${label(node, node.id)}\u300D\u6CA1\u6709\u5165\u7EBF`);
      } else if (inCount !== 1) {
        errors.push(`\u8282\u70B9\u300C${label(node, node.id)}\u300D\u9700\u8981\u4E14\u53EA\u80FD\u6709\u4E00\u6761\u5165\u7EBF\uFF0C\u8BF7\u7528\u5E76\u884C\u7F51\u5173\u6C47\u805A`);
      }
    }
  }
  for (const node of nodes) {
    const type = nodeTypeOf(node);
    if (type?.id !== "control.exclusive") continue;
    const branches = parseBranches(node.fields.branches);
    if (branches.length === 0) {
      errors.push(`\u6392\u4ED6\u7F51\u5173\u300C${label(node, node.id)}\u300D\u81F3\u5C11\u9700\u8981\u4E00\u6761\u5206\u652F`);
      continue;
    }
    const seen = /* @__PURE__ */ new Set();
    let defaultCount = 0;
    branches.forEach((branch, index2) => {
      if (seen.has(branch.id)) errors.push(`\u6392\u4ED6\u7F51\u5173\u300C${label(node, node.id)}\u300D\u5206\u652F ID \u91CD\u590D`);
      seen.add(branch.id);
      if (branch.isDefault === true) {
        defaultCount += 1;
        if (index2 !== branches.length - 1) {
          errors.push(`\u6392\u4ED6\u7F51\u5173\u300C${label(node, node.id)}\u300D\u7684\u9ED8\u8BA4\u5206\u652F\u5FC5\u987B\u653E\u5728\u6700\u540E`);
        }
      } else if (branch.field.trim() === "") {
        errors.push(`\u5206\u652F\u300C${branch.label}\u300D\u7F3A\u5C11\u5224\u65AD\u5B57\u6BB5`);
      }
    });
    if (defaultCount > 1) errors.push(`\u6392\u4ED6\u7F51\u5173\u300C${label(node, node.id)}\u300D\u53EA\u80FD\u6709\u4E00\u4E2A\u9ED8\u8BA4\u5206\u652F`);
    const nodeEdges = outgoing.get(node.id) ?? [];
    for (const edge of nodeEdges) {
      const port = edge.fromPort.startsWith("branch:") ? edge.fromPort.slice(7) : "";
      if (!seen.has(port)) {
        errors.push(`\u6392\u4ED6\u7F51\u5173\u300C${label(node, node.id)}\u300D\u6709\u4E00\u6761\u8FDE\u7EBF\u6307\u5411\u4E0D\u5B58\u5728\u7684\u5206\u652F`);
      }
    }
    for (const branch of branches) {
      const count = nodeEdges.filter((edge) => edge.fromPort === `branch:${branch.id}`).length;
      if (count !== 1) {
        errors.push(`\u5206\u652F\u300C${branch.label}\u300D\u9700\u8981\u4E14\u53EA\u80FD\u6709\u4E00\u6761\u51FA\u7EBF`);
      }
    }
  }
  for (const node of nodes) {
    const type = nodeTypeOf(node);
    if (type === void 0 || type.id === "control.exclusive" || type.category === "source") continue;
    for (const edge of outgoing.get(node.id) ?? []) {
      if (edge.fromPort !== "out") {
        errors.push(`\u8282\u70B9\u300C${label(node, node.id)}\u300D\u7684\u8FDE\u7EBF\u7AEF\u53E3\u65E0\u6548`);
      }
    }
    if (type.id !== "control.parallel" && (outgoing.get(node.id)?.length ?? 0) > 1) {
      errors.push(`\u8282\u70B9\u300C${label(node, node.id)}\u300D\u4E0D\u80FD\u76F4\u63A5\u5206\u53C9\uFF0C\u8BF7\u52A0\u5165\u5E76\u884C\u7F51\u5173`);
    }
  }
  if (trigger !== void 0) {
    const visited = /* @__PURE__ */ new Set();
    const queue = [trigger.id];
    while (queue.length > 0) {
      const id2 = queue.shift();
      if (visited.has(id2)) continue;
      visited.add(id2);
      for (const edge of outgoing.get(id2) ?? []) queue.push(edge.to);
    }
    for (const node of nodes) {
      if (!visited.has(node.id)) {
        errors.push(`\u8282\u70B9\u300C${label(node, node.id)}\u300D\u4ECE\u4FE1\u6E90\u8282\u70B9\u4E0D\u53EF\u8FBE`);
      }
    }
    const color2 = /* @__PURE__ */ new Map();
    for (const node of nodes) color2.set(node.id, "white");
    const stack = [];
    let cycleAt;
    const visit = (id2) => {
      if (cycleAt !== void 0) return;
      color2.set(id2, "gray");
      stack.push(id2);
      for (const edge of outgoing.get(id2) ?? []) {
        const state = color2.get(edge.to);
        if (state === "gray") {
          cycleAt = edge.to;
          return;
        }
        if (state === "white") visit(edge.to);
        if (cycleAt !== void 0) return;
      }
      stack.pop();
      color2.set(id2, "black");
    };
    visit(trigger.id);
    if (cycleAt !== void 0) {
      errors.push(`\u6D41\u7A0B\u4E2D\u5B58\u5728\u56DE\u73AF\uFF08\u7ECF\u8FC7\u300C${label(byId.get(cycleAt), cycleAt)}\u300D\uFF09\uFF1Bv1 \u8BF7\u4F7F\u7528 ForEach \u6216\u8282\u70B9\u91CD\u8BD5`);
    }
  }
  return {
    ok: errors.length === 0,
    errors,
    ...trigger === void 0 ? {} : { triggerNodeId: trigger.id }
  };
}

// src/shared/routes.ts
var API_PREFIX = "/trade-flow/api";
var API_BASE = API_PREFIX.slice(1);
var MAP_ASSET_PATH = "/trade-flow/assets/map.pmtiles";
var MAP_ASSET_URL = MAP_ASSET_PATH.slice(1);
var HEALTH_ROUTE = `${API_BASE}/health`;
var PROCESSES_ROUTE = `${API_BASE}/processes`;
var EVENTS_ROUTE = `${API_BASE}/events`;
var IMPORT_ROUTE = `${API_BASE}/import`;
var DISCOVER_ROUTE = `${API_BASE}/discover`;
var FILES_ROUTE = `${API_BASE}/files`;
var TRACKING_STATUS_ROUTE = `${API_BASE}/tracking/status`;
var TRACKING_QUERY_ROUTE = `${API_BASE}/tracking/query`;
var STUDIO_API_PREFIX = "/trade-flow-studio/api";
var STUDIO_API_BASE = STUDIO_API_PREFIX.slice(1);
var STUDIO_BOOTSTRAP_ROUTE = `${STUDIO_API_BASE}/bootstrap`;
var STUDIO_WORKFLOWS_ROUTE = `${STUDIO_API_BASE}/workflows`;
var STUDIO_RUNS_ROUTE = `${STUDIO_API_BASE}/runs`;
var STUDIO_TASKS_ROUTE = `${STUDIO_API_BASE}/tasks`;
var STUDIO_EVENTS_ROUTE = `${STUDIO_API_BASE}/events`;
var STUDIO_FILES_ROUTE = `${STUDIO_API_BASE}/files`;
var STUDIO_DATASETS_ROUTE = `${STUDIO_API_BASE}/datasets`;
var studioArtifactRoute = (runId, name2) => `${STUDIO_API_BASE}/artifacts/${encodeURIComponent(runId)}/${encodeURIComponent(name2)}`;
var studioWorkflowRoute = (id2) => `${STUDIO_WORKFLOWS_ROUTE}/${encodeURIComponent(id2)}`;
var studioWorkflowPublishRoute = (id2) => `${studioWorkflowRoute(id2)}/publish`;
var studioWorkflowRunsRoute = (id2) => `${studioWorkflowRoute(id2)}/runs`;
var studioRunRoute = (id2) => `${STUDIO_RUNS_ROUTE}/${encodeURIComponent(id2)}`;
var studioRunCancelRoute = (id2) => `${studioRunRoute(id2)}/cancel`;
var studioTaskDecisionRoute = (runId, taskId) => `${studioRunRoute(runId)}/tasks/${encodeURIComponent(taskId)}/decide`;
var studioWaitReceiveRoute = (runId, nodeId) => `${studioRunRoute(runId)}/waits/${encodeURIComponent(nodeId)}/receive`;
var RUNS_ROUTE = `${API_BASE}/runs`;

// src/client/data/studio-api.ts
var StudioApiError = class extends Error {
  constructor(code, status, message, details, current) {
    super(message ?? code);
    this.code = code;
    this.status = status;
    this.details = details;
    this.current = current;
    this.name = "StudioApiError";
  }
};
async function request(route, options = {}) {
  const headers = { accept: "application/json" };
  if (options.body !== void 0) headers["content-type"] = "application/json";
  let response;
  try {
    response = await fetch(route, {
      method: options.method ?? "GET",
      credentials: "same-origin",
      headers,
      body: options.body === void 0 ? void 0 : JSON.stringify(options.body),
      signal: options.signal
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new StudioApiError("network", 0, "\u65E0\u6CD5\u8FDE\u63A5\u672C\u5730\u5DE5\u4F5C\u6D41\u670D\u52A1");
  }
  if (response.status === 204) return void 0;
  let body;
  try {
    body = await response.json();
  } catch {
    body = void 0;
  }
  if (!response.ok) {
    const envelope = typeof body === "object" && body !== null ? body : void 0;
    throw new StudioApiError(
      typeof envelope?.error === "string" ? envelope.error : "request-failed",
      response.status,
      typeof envelope?.message === "string" ? envelope.message : void 0,
      envelope?.details,
      envelope?.current
    );
  }
  return body;
}
async function fetchStudioBootstrap(signal) {
  return request(STUDIO_BOOTSTRAP_ROUTE, { signal });
}
async function createStudioWorkflow(name2, description = "") {
  const body = await request(STUDIO_WORKFLOWS_ROUTE, {
    method: "POST",
    body: { name: name2, description }
  });
  return body.workflow;
}
async function saveStudioWorkflow(id2, input) {
  const body = await request(studioWorkflowRoute(id2), {
    method: "PATCH",
    body: input
  });
  return body.workflow;
}
async function publishStudioWorkflow(id2, revision) {
  const body = await request(studioWorkflowPublishRoute(id2), {
    method: "POST",
    body: { revision }
  });
  return body.workflow;
}
async function deleteStudioWorkflow(id2) {
  await request(studioWorkflowRoute(id2), { method: "DELETE" });
}
async function startStudioRun(workflowId, options = {}) {
  const body = await request(studioWorkflowRunsRoute(workflowId), {
    method: "POST",
    body: options
  });
  return body.run;
}
async function fetchStudioRun(id2, signal) {
  const body = await request(studioRunRoute(id2), { signal });
  return body.run;
}
async function fetchStudioRuns(signal) {
  const body = await request(STUDIO_RUNS_ROUTE, { signal });
  return body.runs;
}
async function cancelStudioRun(id2) {
  const body = await request(studioRunCancelRoute(id2), {
    method: "POST",
    body: {}
  });
  return body.run;
}
async function fetchStudioTasks(signal) {
  const body = await request(STUDIO_TASKS_ROUTE, { signal });
  return body.tasks;
}
async function decideStudioTask(runId, taskId, decision, values, note) {
  const body = await request(studioTaskDecisionRoute(runId, taskId), {
    method: "POST",
    body: { decision, values, note }
  });
  return body.task;
}
async function receiveStudioWait(runId, nodeId, payload) {
  const body = await request(studioWaitReceiveRoute(runId, nodeId), {
    method: "POST",
    body: { payload }
  });
  return body.wait;
}
async function uploadStudioFile(file) {
  let response;
  try {
    response = await fetch(`${STUDIO_FILES_ROUTE}?name=${encodeURIComponent(file.name)}`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": file.type || "application/octet-stream" },
      body: file
    });
  } catch {
    throw new StudioApiError("network", 0, "\u6587\u4EF6\u4E0A\u4F20\u5931\u8D25\uFF1A\u65E0\u6CD5\u8FDE\u63A5\u672C\u5730\u670D\u52A1");
  }
  if (!response.ok) {
    let body2;
    try {
      body2 = await response.json();
    } catch {
      body2 = void 0;
    }
    const envelope = typeof body2 === "object" && body2 !== null ? body2 : void 0;
    throw new StudioApiError(
      typeof envelope?.error === "string" ? envelope.error : "upload-failed",
      response.status,
      typeof envelope?.message === "string" ? envelope.message : "\u6587\u4EF6\u4E0A\u4F20\u5931\u8D25"
    );
  }
  const body = await response.json();
  return body.file;
}

// src/client/theme.ts
var import_react3 = require("react");
var STORAGE_KEY = "trade-flow.theme";
function initialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
  }
  return typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function useTheme() {
  const [theme, setTheme] = (0, import_react3.useState)(initialTheme);
  (0, import_react3.useEffect)(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
    }
  }, [theme]);
  return {
    theme,
    toggle: () => setTheme((current) => current === "dark" ? "light" : "dark")
  };
}

// src/client/ui-settings.ts
var import_react4 = require("react");
var FONT_SCALE_OPTIONS = [
  { value: 0.9, label: "\u5C0F", hint: "90%" },
  { value: 1, label: "\u6807\u51C6", hint: "100%" },
  { value: 1.1, label: "\u5927", hint: "110%" },
  { value: 1.2, label: "\u7279\u5927", hint: "120%" }
];
var STORAGE_KEY2 = "trade-flow.ui.v1";
var DEFAULT_SETTINGS = { fontScale: 1 };
function isFontScale(value2) {
  return FONT_SCALE_OPTIONS.some((option) => option.value === value2);
}
function loadUiSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY2);
    if (raw === null) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return isFontScale(parsed.fontScale) ? { fontScale: parsed.fontScale } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
function saveUiSettings(settings) {
  try {
    window.localStorage.setItem(STORAGE_KEY2, JSON.stringify(settings));
  } catch {
  }
}
function useUiSettings() {
  const [settings, setSettings] = (0, import_react4.useState)(loadUiSettings);
  (0, import_react4.useEffect)(() => {
    saveUiSettings(settings);
  }, [settings]);
  return {
    settings,
    setFontScale: (value2) => {
      if (!isFontScale(value2)) return;
      setSettings((current) => current.fontScale === value2 ? current : { ...current, fontScale: value2 });
    }
  };
}

// src/client/components/SettingsDialog.tsx
var import_react5 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
function SettingsDialog({
  fontScale,
  onChange,
  onClose
}) {
  const titleId = (0, import_react5.useId)();
  const selectedRef = (0, import_react5.useRef)(null);
  const invokerRef = (0, import_react5.useRef)(
    document.activeElement instanceof HTMLElement ? document.activeElement : null
  );
  (0, import_react5.useEffect)(() => {
    selectedRef.current?.focus();
    return () => {
      invokerRef.current?.focus?.();
    };
  }, []);
  (0, import_react5.useEffect)(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "div",
    {
      className: "tf-modal",
      role: "presentation",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose();
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "div",
        {
          className: "tf-dialog tf-dialog--settings",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": titleId,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tf-dialog__head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tf-dialog__eyebrow", children: "\u6D41\u7A0B\u5DE5\u4F5C\u53F0" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { id: titleId, children: "\u901A\u7528\u8BBE\u7F6E" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  type: "button",
                  className: "tf-icon-button",
                  onClick: onClose,
                  "aria-label": "\u5173\u95ED\u8BBE\u7F6E",
                  children: "\xD7"
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "tf-settings__section", "aria-labelledby": `${titleId}-font`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tf-settings__label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { id: `${titleId}-font`, children: "\u754C\u9762\u5B57\u53F7" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: "\u8C03\u6574\u5DE5\u4F5C\u53F0\u5185\u6587\u5B57\u4E0E\u5361\u7247\u7684\u6574\u4F53\u5927\u5C0F\uFF0C\u7ACB\u5373\u751F\u6548\u3002" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "tf-settings__reset",
                    onClick: () => onChange(1),
                    disabled: fontScale === 1,
                    children: "\u6062\u590D\u6807\u51C6"
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tf-font-options", role: "radiogroup", "aria-label": "\u754C\u9762\u5B57\u53F7", children: FONT_SCALE_OPTIONS.map((option) => {
                const active = option.value === fontScale;
                return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                  "button",
                  {
                    ref: active ? selectedRef : void 0,
                    type: "button",
                    role: "radio",
                    "aria-checked": active,
                    className: "tf-font-option",
                    onClick: () => onChange(option.value),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: `${Math.round(16 * option.value)}px` }, children: option.label }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: option.hint })
                    ]
                  },
                  option.value
                );
              }) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "tf-font-preview", "aria-hidden": "true", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "tf-font-preview__eyebrow", children: "\u9884\u89C8 \xB7 \u4E2D\u97E9\u6D77\u8FD0" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: "\u6D41\u7A0B\u5DE5\u4F5C\u53F0\u628A\u6D41\u7A0B\u3001\u80FD\u529B\u3001\u4FE1\u606F\u548C\u822A\u7EBF\u653E\u5728\u540C\u4E00\u5F20\u684C\u9762\u4E0A\u3002" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: "\u5B57\u53F7\u4FDD\u5B58\u5728\u5F53\u524D\u6D4F\u89C8\u5668\uFF0C\u53EA\u5F71\u54CD\u8FD9\u4E2A\u5DE5\u4F5C\u53F0\u3002" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "tf-dialog__actions", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "tf-button tf-button--primary", onClick: onClose, children: "\u5B8C\u6210" }) })
          ]
        }
      )
    }
  );
}

// src/client/components/studio/StudioCanvas.tsx
var import_react9 = require("react");

// src/client/components/studio/StudioIcon.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var ICONS = {
  play: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M8 5.2v13.6L19 12 8 5.2Z" }),
  clock: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "12", cy: "12", r: "8.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 7.5v5l3.2 1.9" })
  ] }),
  bolt: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M13.2 2.5 4.8 13.8h6L9.8 21.5l8.4-11.3h-6l1-7.7Z" }),
  pause: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M8.5 5v14" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M15.5 5v14" })
  ] }),
  branch: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M6 4v5.2a4 4 0 0 0 4 4h8" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M6 20v-5.2a4 4 0 0 1 4-4" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m15.5 10.5 3 2.7-3 2.7" })
  ] }),
  parallel: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M4 12h6" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M10 12V6h10" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M10 12v6h10" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "4", cy: "12", r: "1.1" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "20", cy: "6", r: "1.1" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "20", cy: "18", r: "1.1" })
  ] }),
  subflow: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "3.5", y: "4", width: "8", height: "6", rx: "1.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "12.5", y: "14", width: "8", height: "6", rx: "1.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M7.5 10v4.5h5" })
  ] }),
  repeat: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M4.5 9a7.5 7.5 0 0 1 12.8-4.2L20 7.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M20 4v3.5h-3.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M19.5 15a7.5 7.5 0 0 1-12.8 4.2L4 16.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M4 20v-3.5h3.5" })
  ] }),
  stop: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "5.5", y: "5.5", width: "13", height: "13", rx: "2" }),
  user: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "12", cy: "8", r: "3.4" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M5.5 20c.6-3.6 3.1-5.6 6.5-5.6s5.9 2 6.5 5.6" })
  ] }),
  check: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m4.8 12.5 4.6 4.6L19.4 6.8" }),
  spark: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 3.5c.6 4.9 2.6 6.9 7.5 7.5-4.9.6-6.9 2.6-7.5 7.5-.6-4.9-2.6-6.9-7.5-7.5 4.9-.6 6.9-2.6 7.5-7.5Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M18.5 17.5c.2 1.5.8 2.1 2.3 2.3-1.5.2-2.1.8-2.3 2.3-.2-1.5-.8-2.1-2.3-2.3 1.5-.2 2.1-.8 2.3-2.3Z" })
  ] }),
  zap: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M13.5 2.5 5 14h5.6L9.5 21.5 18 10h-5.6l1.1-7.5Z" }),
  globe: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "12", cy: "12", r: "8.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M3.8 12h16.4" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 3.8c2.2 2.3 3.3 5 3.3 8.2s-1.1 5.9-3.3 8.2c-2.2-2.3-3.3-5-3.3-8.2S9.8 6.1 12 3.8Z" })
  ] }),
  package: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m4.3 7.3 7.7 4 7.7-4" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 11.3V21" })
  ] }),
  ship: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M5 18.2c1.4.8 2.8 1.2 4.2 1.2 1.3 0 2.3-.4 3.3-1.2.9.8 2 1.2 3.3 1.2 1.4 0 2.8-.4 4.2-1.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M6.5 16.5 8 11h8l1.5 5.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 11V5.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 5.5 16 7l-4 1.8" })
  ] }),
  file: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M6 3.5h7l5 5V20.5H6Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M13 3.5v5h5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M9 13h6M9 16.5h4.5" })
  ] }),
  alert: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 3.8 21 20H3L12 3.8Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 9v5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "12", cy: "17", r: ".8", fill: "currentColor", stroke: "none" })
  ] }),
  inbox: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M4 5.5h16v13H4Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M4 13h4l1.7 2.2h4.6L16 13h4" })
  ] }),
  plus: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 5v14M5 12h14" }),
  close: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m6 6 12 12M18 6 6 18" }),
  search: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "10.8", cy: "10.8", r: "6.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m15.5 15.5 4.2 4.2" })
  ] }),
  trash: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M4.5 7h15" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M9 7V4.5h6V7" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M6.5 7l.8 13h9.4l.8-13" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M10 11v5M14 11v5" })
  ] }),
  chevron: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m8.5 10 3.5 3.5 3.5-3.5" }),
  save: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M5 4.5h11l3 3V20H5Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M8 4.5v5h7v-5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M8 20v-6h8v6" })
  ] }),
  publish: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 16V4.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m7.5 9 4.5-4.5L16.5 9" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M5 15v4.5h14V15" })
  ] }),
  cancel: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "12", cy: "12", r: "8" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m9 9 6 6M15 9l-6 6" })
  ] }),
  sun: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" })
  ] }),
  moon: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" }),
  fit: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_jsx_runtime3.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" }) }),
  zoomIn: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "10.8", cy: "10.8", r: "6.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m15.5 15.5 4.2 4.2M10.8 8v5.6M8 10.8h5.6" })
  ] }),
  zoomOut: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "10.8", cy: "10.8", r: "6.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "m15.5 15.5 4.2 4.2M8 10.8h5.6" })
  ] }),
  more: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "5", cy: "12", r: "1.2", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "12", cy: "12", r: "1.2", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "19", cy: "12", r: "1.2", fill: "currentColor", stroke: "none" })
  ] })
};
function StudioIcon({
  name: name2,
  size = 16,
  className
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    "svg",
    {
      className,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.6",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      children: ICONS[name2] ?? ICONS.more
    }
  );
}

// src/client/components/studio/StudioEdgeLine.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function StudioEdgeLine({
  id: id2,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  label: label2,
  markerEnd,
  style: style2
}) {
  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: 0.3
  });
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(BaseEdge, { id: id2, path, markerEnd, style: style2 }),
    label2 !== void 0 && label2 !== null && label2 !== "" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(EdgeLabelRenderer, { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      "div",
      {
        className: "tf-edge-label",
        style: { transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` },
        children: label2
      }
    ) })
  ] });
}

// src/client/components/studio/StudioNodeCard.tsx
var import_react7 = require("react");
var import_jsx_runtime5 = require("react/jsx-runtime");
var STATUS_LABEL = {
  pending: "\u5F85\u6267\u884C",
  running: "\u6267\u884C\u4E2D",
  "awaiting-human": "\u5F85\u4EBA\u5DE5",
  "awaiting-event": "\u5F85\u4E8B\u4EF6",
  succeeded: "\u5DF2\u5B8C\u6210",
  failed: "\u5931\u8D25",
  skipped: "\u5DF2\u8DF3\u8FC7",
  cancelled: "\u5DF2\u53D6\u6D88"
};
var BRANCH_ROW_START = 86;
var BRANCH_ROW_HEIGHT = 25;
function StudioNodeCard({ data, selected: selected2 }) {
  const { node, runNode, onRename, onOpen } = data;
  const type = nodeTypeOf(node);
  const ports = portsForNode(node);
  const branches = parseBranches(node.fields.branches);
  const [editing, setEditing] = (0, import_react7.useState)(false);
  const [title, setTitle] = (0, import_react7.useState)(node.title);
  const inputRef = (0, import_react7.useRef)(null);
  const status = runNode?.status;
  (0, import_react7.useEffect)(() => {
    setTitle(node.title);
  }, [node.title]);
  (0, import_react7.useEffect)(() => {
    if (!editing) return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [editing]);
  const commit = () => {
    const next = title.trim();
    setEditing(false);
    if (next !== "" && next !== node.title) onRename(node.id, next.slice(0, 160));
    else setTitle(node.title);
  };
  if (type === void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "tf-node-card tf-node-card--broken", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
      "\u672A\u77E5\u8282\u70B9\uFF1A",
      node.typeId
    ] }) });
  }
  const statusClass = status === void 0 ? "" : ` is-run-${status}`;
  const selectedClass = selected2 ? " is-selected" : "";
  const plannedClass = type.available === false ? " is-planned" : "";
  const branchHeight = branches.length * BRANCH_ROW_HEIGHT;
  const minHeight = branches.length > 0 ? 92 + branchHeight : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
    "article",
    {
      className: `tf-node-card${selectedClass}${statusClass}${plannedClass}`,
      style: {
        "--tf-node-accent": type.accent,
        ...minHeight > 0 ? { minHeight } : {}
      },
      "data-node-id": node.id,
      "data-status": status ?? "idle",
      onDoubleClick: (event) => {
        if (!editing) {
          event.stopPropagation();
          onOpen(node.id);
        }
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__accent" }),
        ports.inputs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          Handle,
          {
            type: "target",
            position: Position.Left,
            id: "in",
            className: "tf-node-handle tf-node-handle--in"
          }
        ),
        ports.outputs.map((port, index2) => {
          const top = branches.length > 0 ? BRANCH_ROW_START + index2 * BRANCH_ROW_HEIGHT + BRANCH_ROW_HEIGHT / 2 : void 0;
          return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            Handle,
            {
              type: "source",
              position: Position.Right,
              id: port.id,
              className: "tf-node-handle tf-node-handle--out",
              style: top === void 0 ? void 0 : { top }
            },
            port.id
          );
        }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("header", { className: "tf-node-card__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__icon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(StudioIcon, { name: type.icon, size: 16 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__kind", children: type.label }),
          type.customTool === true && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__trade", children: "\u5DE5\u5177" }),
          type.customTool !== true && type.trade === true && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__trade", children: "\u5185\u7F6E" }),
          status !== void 0 && status !== "pending" && /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: `tf-node-card__status tf-node-card__status--${status}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", {}),
            STATUS_LABEL[status] ?? status
          ] })
        ] }),
        editing ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            ref: inputRef,
            className: "tf-node-card__title-input nodrag",
            value: title,
            maxLength: 160,
            onChange: (event) => setTitle(event.target.value),
            onBlur: commit,
            onKeyDown: (event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commit();
              } else if (event.key === "Escape") {
                event.preventDefault();
                setTitle(node.title);
                setEditing(false);
              }
            },
            onDoubleClick: (event) => event.stopPropagation()
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "h3",
          {
            className: "tf-node-card__title",
            title: "\u53CC\u51FB\u7F16\u8F91\u6807\u9898",
            onDoubleClick: (event) => {
              event.stopPropagation();
              event.preventDefault();
              setEditing(true);
            },
            children: node.title
          }
        ),
        branches.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "tf-node-card__branches", children: branches.map((branch) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "tf-node-card__branch", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__branch-dot" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__branch-label", children: branch.label }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__branch-rule", children: branch.isDefault === true ? "\u9ED8\u8BA4" : `${branch.field || "\u2014"} ${operatorLabel(branch.operator)} ${branch.value}` })
        ] }, branch.id)) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "tf-node-card__summary", children: summarizeNode(node) }),
        status === "running" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__pulse", "aria-hidden": "true" }),
        status === "awaiting-human" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__await", "aria-hidden": "true" }),
        status === "awaiting-event" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "tf-node-card__await", "aria-hidden": "true" })
      ]
    }
  );
}
function operatorLabel(operator) {
  switch (operator) {
    case "equals":
      return "=";
    case "not_equals":
      return "\u2260";
    case "contains":
      return "\u5305\u542B";
    case "gt":
      return ">";
    case "gte":
      return "\u2265";
    case "lt":
      return "<";
    case "lte":
      return "\u2264";
    case "exists":
      return "\u5B58\u5728";
    default:
      return operator;
  }
}

// src/client/components/studio/StudioCanvas.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
var NODE_TYPES_MAP = { studio: StudioNodeCard };
var EDGE_TYPES_MAP = { studio: StudioEdgeLine };
var CATEGORY_COLOR = {
  source: "#8a6a2f",
  control: "#35566b",
  action: "#4f6f63"
};
function StudioCanvas(props) {
  const {
    workflow,
    nodes,
    edges,
    tools,
    selectedNodeId,
    focusNode,
    layoutNonce,
    run,
    onSelectNode,
    onAddNode,
    onMoveNode,
    onCommitMove,
    onDeleteNode,
    onDeleteEdge,
    onConnect,
    onRenameNode,
    onAutoLayout,
    onToast,
    onOpenRun
  } = props;
  const { fitView, setViewport, setCenter, zoomIn, zoomOut, screenToFlowPosition } = useReactFlow();
  const [selectedEdgeId, setSelectedEdgeId] = (0, import_react9.useState)();
  const [quickAdd, setQuickAdd] = (0, import_react9.useState)();
  const [quickQuery, setQuickQuery] = (0, import_react9.useState)("");
  const wrapperRef = (0, import_react9.useRef)(null);
  const lastWorkflowRef = (0, import_react9.useRef)(void 0);
  const lastFocusRef = (0, import_react9.useRef)(void 0);
  const [nodeDims, setNodeDims] = (0, import_react9.useState)({});
  const flowNodes = (0, import_react9.useMemo)(() => nodes.map((node) => ({
    id: node.id,
    type: "studio",
    position: node.position,
    selected: node.id === selectedNodeId,
    ...nodeDims[node.id] === void 0 ? {} : { measured: nodeDims[node.id] },
    data: {
      node,
      ...run?.nodes[node.id] === void 0 ? {} : { runNode: run.nodes[node.id] },
      onRename: onRenameNode,
      onOpen: onSelectNode
    }
  })), [nodeDims, nodes, onRenameNode, onSelectNode, run, selectedNodeId]);
  const flowEdges = (0, import_react9.useMemo)(() => {
    const labels = /* @__PURE__ */ new Map();
    for (const node of nodes) {
      const branches = parseBranches(node.fields.branches);
      for (const branch of branches) {
        labels.set(`${node.id}:${branchPortId(branch.id)}`, branch.label);
      }
    }
    return edges.map((edge) => {
      const state = run?.edgeStates[edge.id];
      const active = state === "delivered" && run?.status === "running";
      const done = state === "delivered" && run?.status !== "running";
      const dead = state === "dead";
      return {
        id: edge.id,
        source: edge.from,
        target: edge.to,
        sourceHandle: edge.fromPort,
        targetHandle: "in",
        type: "studio",
        selected: edge.id === selectedEdgeId,
        animated: active,
        className: `tf-edge${active ? " tf-edge--active" : ""}${done ? " tf-edge--done" : ""}${dead ? " tf-edge--dead" : ""}`,
        label: labels.get(`${edge.from}:${edge.fromPort}`),
        labelShowBg: true,
        labelBgPadding: [4, 2],
        labelBgBorderRadius: 3,
        markerEnd: { type: MarkerType.ArrowClosed, width: 11, height: 11, color: "var(--tf-edge)" },
        style: dead ? { stroke: "var(--tf-rule-strong)", strokeDasharray: "4 5", opacity: 0.42, strokeLinecap: "round" } : active ? { stroke: "var(--tf-run)", strokeWidth: 2, strokeLinecap: "round" } : done ? { stroke: "var(--tf-run-ok)", strokeWidth: 1.6, opacity: 0.78, strokeLinecap: "round" } : { stroke: "var(--tf-edge)", strokeWidth: 1.55, strokeLinecap: "round" }
      };
    });
  }, [edges, nodes, run, selectedEdgeId]);
  (0, import_react9.useEffect)(() => {
    if (lastWorkflowRef.current === workflow.id) return;
    lastWorkflowRef.current = workflow.id;
    const timer2 = setTimeout(() => {
      void setViewport({ x: 56, y: 56, zoom: 0.72 });
    }, 90);
    return () => clearTimeout(timer2);
  }, [setViewport, workflow.id]);
  (0, import_react9.useEffect)(() => {
    if (focusNode === void 0 || lastFocusRef.current === focusNode.nonce) return;
    lastFocusRef.current = focusNode.nonce;
    const node = workflow.nodes.find((entry) => entry.id === focusNode.id);
    if (node === void 0) return;
    const timer2 = setTimeout(() => {
      void setCenter(node.position.x + 116, node.position.y + 45, { zoom: 0.85, duration: 280 });
    }, 60);
    return () => clearTimeout(timer2);
  }, [focusNode, setCenter, workflow.nodes]);
  (0, import_react9.useEffect)(() => {
    if (layoutNonce === 0) return;
    const timer2 = setTimeout(() => {
      void setViewport({ x: 56, y: 56, zoom: 0.72 });
    }, 70);
    return () => clearTimeout(timer2);
  }, [layoutNonce, setViewport]);
  (0, import_react9.useEffect)(() => {
    const onKey = (event) => {
      const target = event.target;
      if (target !== null && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
      if (event.key === "Escape") {
        setQuickAdd(void 0);
        setSelectedEdgeId(void 0);
        onSelectNode(void 0);
        return;
      }
      if (event.key !== "Delete" && event.key !== "Backspace") return;
      if (selectedEdgeId !== void 0) {
        event.preventDefault();
        onDeleteEdge(selectedEdgeId);
        setSelectedEdgeId(void 0);
      } else if (selectedNodeId !== void 0) {
        event.preventDefault();
        onDeleteNode(selectedNodeId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDeleteEdge, onDeleteNode, onSelectNode, selectedEdgeId, selectedNodeId]);
  const handleNodesChange = (0, import_react9.useCallback)((changes) => {
    for (const change of changes) {
      if (change.type === "position" && change.position !== void 0 && change.dragging === true) {
        onMoveNode(change.id, change.position);
      } else if (change.type === "dimensions" && change.dimensions !== void 0) {
        setNodeDims((current) => {
          const previous = current[change.id];
          if (previous !== void 0 && previous.width === change.dimensions?.width && previous.height === change.dimensions?.height) return current;
          return {
            ...current,
            [change.id]: {
              width: change.dimensions?.width ?? 0,
              height: change.dimensions?.height ?? 0
            }
          };
        });
      } else if (change.type === "remove") {
        onDeleteNode(change.id);
      }
    }
  }, [onDeleteNode, onMoveNode]);
  const handleEdgesChange = (0, import_react9.useCallback)((changes) => {
    for (const change of changes) {
      if (change.type === "remove") onDeleteEdge(change.id);
    }
  }, [onDeleteEdge]);
  const validationMessage = (connection) => {
    if (connection.source === null || connection.target === null) return "\u8FDE\u7EBF\u7F3A\u5C11\u7AEF\u70B9";
    if (connection.source === connection.target) return "\u8282\u70B9\u4E0D\u80FD\u8FDE\u63A5\u81EA\u8EAB";
    const source = nodes.find((node) => node.id === connection.source);
    const target = nodes.find((node) => node.id === connection.target);
    if (source === void 0 || target === void 0) return "\u8282\u70B9\u4E0D\u5B58\u5728";
    const sourceType = nodeTypeOf(source);
    const targetType = nodeTypeOf(target);
    if (sourceType?.primitive === "end") return "\u7ED3\u675F\u8282\u70B9\u4E0D\u80FD\u7EE7\u7EED\u8FDE\u7EBF";
    if (targetType?.category === "source") return "\u4FE1\u6E90\u8282\u70B9\u53EA\u80FD\u5F00\u59CB\u6D41\u7A0B\uFF0C\u4E0D\u80FD\u4F5C\u4E3A\u76EE\u6807";
    const incoming = edges.filter((edge) => edge.to === target.id).length;
    if (targetType?.id !== "control.parallel" && incoming > 0) {
      return "\u666E\u901A\u8282\u70B9\u53EA\u80FD\u6709\u4E00\u4E2A\u5165\u53E3\uFF0C\u8BF7\u7528\u5E76\u884C\u7F51\u5173\u6C47\u805A";
    }
    if (sourceType?.id !== "control.parallel") {
      const port = connection.sourceHandle ?? "out";
      if (edges.some((edge) => edge.from === source.id && edge.fromPort === port)) {
        return "\u8FD9\u4E2A\u51FA\u53E3\u5DF2\u7ECF\u6709\u4E00\u6761\u8FDE\u7EBF\uFF0C\u8BF7\u5148\u5220\u9664\u65E7\u8FDE\u7EBF";
      }
    }
    return void 0;
  };
  const handleConnect = (connection) => {
    const problem = validationMessage(connection);
    if (problem !== void 0) {
      onToast(problem);
      return;
    }
    onConnect(connection);
  };
  const handleDrop = (event) => {
    event.preventDefault();
    const typeId = event.dataTransfer.getData("application/x-trade-flow-node");
    if (typeId === "") return;
    const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    onAddNode(typeId, { x: position.x - 116, y: position.y - 42 });
  };
  const handleDoubleClick = (event) => {
    const target = event.target;
    if (!target.classList.contains("react-flow__pane")) return;
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (rect === void 0) return;
    const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const left = Math.max(12, Math.min(event.clientX - rect.left, rect.width - 300));
    const top = Math.max(12, Math.min(event.clientY - rect.top, rect.height - 380));
    setQuickAdd({
      screenX: event.clientX,
      screenY: event.clientY,
      flowX: position.x,
      flowY: position.y,
      left,
      top
    });
    setQuickQuery("");
  };
  const allNodeTypes = [...NODE_TYPES, ...tools.map(toolNodeType)];
  const quickItems = allNodeTypes.filter((type) => type.available !== false && (quickQuery.trim() === "" || `${type.label} ${type.description}`.toLowerCase().includes(quickQuery.trim().toLowerCase())));
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
    "div",
    {
      ref: wrapperRef,
      className: "tf-canvas",
      onDragOver: (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      },
      onDrop: handleDrop,
      onDoubleClick: handleDoubleClick,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          index,
          {
            nodes: flowNodes,
            edges: flowEdges,
            nodeTypes: NODE_TYPES_MAP,
            edgeTypes: EDGE_TYPES_MAP,
            onNodesChange: handleNodesChange,
            onEdgesChange: handleEdgesChange,
            onNodeClick: (_event, node) => {
              setSelectedEdgeId(void 0);
              onSelectNode(node.id);
            },
            onNodeDoubleClick: (_event, node) => onSelectNode(node.id),
            onEdgeClick: (_event, edge) => {
              setSelectedEdgeId(edge.id);
              onSelectNode(void 0);
            },
            onPaneClick: () => {
              setSelectedEdgeId(void 0);
              onSelectNode(void 0);
              setQuickAdd(void 0);
            },
            onNodeDragStop: () => onCommitMove(),
            onConnect: handleConnect,
            deleteKeyCode: null,
            multiSelectionKeyCode: null,
            zoomOnDoubleClick: false,
            nodesDraggable: true,
            nodesConnectable: true,
            elementsSelectable: true,
            minZoom: 0.25,
            maxZoom: 1.7,
            defaultViewport: { x: 56, y: 56, zoom: 0.72 },
            connectionLineStyle: { stroke: "var(--tf-run)", strokeWidth: 1.6, strokeDasharray: "5 3" },
            proOptions: { hideAttribution: false },
            className: "tf-canvas__flow",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                Background,
                {
                  variant: BackgroundVariant.Dots,
                  gap: 22,
                  size: 1.15,
                  color: "var(--tf-canvas-dot)"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                MiniMap,
                {
                  pannable: true,
                  zoomable: true,
                  position: "bottom-right",
                  className: "tf-canvas__minimap",
                  nodeColor: (node) => {
                    const data = node.data;
                    const type = data?.node === void 0 ? void 0 : nodeTypeOf(data.node);
                    return type === void 0 ? "#8d9992" : CATEGORY_COLOR[type.category];
                  },
                  nodeStrokeWidth: 2,
                  maskColor: "rgba(18, 23, 26, 0.09)"
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tf-canvas__tools", role: "toolbar", "aria-label": "\u753B\u5E03\u5DE5\u5177", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", onClick: () => void fitView({ padding: 0.16, duration: 320, maxZoom: 1 }), title: "\u9002\u5E94\u753B\u5E03", "aria-label": "\u9002\u5E94\u753B\u5E03", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StudioIcon, { name: "fit", size: 15 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", onClick: () => void zoomIn({ duration: 180 }), title: "\u653E\u5927", "aria-label": "\u653E\u5927", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StudioIcon, { name: "zoomIn", size: 15 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", onClick: () => void zoomOut({ duration: 180 }), title: "\u7F29\u5C0F", "aria-label": "\u7F29\u5C0F", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StudioIcon, { name: "zoomOut", size: 15 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tf-canvas__tool-sep" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", onClick: onAutoLayout, title: "\u6309\u7ED3\u6784\u6392\u5E03", "aria-label": "\u6309\u7ED3\u6784\u6392\u5E03", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StudioIcon, { name: "branch", size: 15 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", onClick: onOpenRun, title: "\u8FD0\u884C\u9762\u677F", "aria-label": "\u8FD0\u884C\u9762\u677F", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StudioIcon, { name: "inbox", size: 15 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tf-canvas__legend", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { className: "is-source" }),
            "\u4FE1\u6E90"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { className: "is-control" }),
            "\u63A7\u5236"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { className: "is-action" }),
            "\u52A8\u4F5C"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("em", { children: "\u53CC\u51FB\u7A7A\u767D\u5904\u5FEB\u901F\u6DFB\u52A0" })
        ] }),
        quickAdd !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "div",
          {
            className: "tf-quickadd",
            style: { left: quickAdd.left, top: quickAdd.top },
            onDoubleClick: (event) => event.stopPropagation(),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("header", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "tf-quickadd__eyebrow", children: "Quick add" }),
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("strong", { children: "\u5728\u753B\u5E03\u4E0A\u6DFB\u52A0\u8282\u70B9" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", onClick: () => setQuickAdd(void 0), "aria-label": "\u5173\u95ED", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StudioIcon, { name: "close", size: 14 }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "tf-quickadd__search", children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StudioIcon, { name: "search", size: 13 }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                  "input",
                  {
                    autoFocus: true,
                    value: quickQuery,
                    onChange: (event) => setQuickQuery(event.target.value),
                    placeholder: "\u8F93\u5165\u8282\u70B9\u540D\u79F0",
                    onKeyDown: (event) => {
                      if (event.key === "Escape") setQuickAdd(void 0);
                    }
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tf-quickadd__list", children: [
                CATEGORY_ORDER.map((category) => {
                  const items = quickItems.filter((type) => type.category === category);
                  if (items.length === 0) return null;
                  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "tf-quickadd__group", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "tf-quickadd__group-title", style: { color: CATEGORY_META[category].accent }, children: CATEGORY_META[category].label }),
                    items.map((type) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          onAddNode(type.id, { x: quickAdd.flowX - 116, y: quickAdd.flowY - 42 });
                          setQuickAdd(void 0);
                        },
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(StudioIcon, { name: type.icon, size: 14 }),
                          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: type.label }),
                          type.customTool === true && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("em", { children: "\u5DE5\u5177" }),
                          type.customTool !== true && type.trade === true && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("em", { children: "\u5185\u7F6E" })
                        ]
                      },
                      type.id
                    ))
                  ] }, category);
                }),
                quickItems.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "tf-quickadd__empty", children: "\u6CA1\u6709\u5339\u914D\u8282\u70B9" })
              ] })
            ]
          }
        )
      ]
    }
  );
}

// src/client/components/studio/StudioInspector.tsx
var import_react11 = require("react");
var import_jsx_runtime7 = require("react/jsx-runtime");
var OPERATOR_LABELS = {
  equals: "\u7B49\u4E8E",
  not_equals: "\u4E0D\u7B49\u4E8E",
  contains: "\u5305\u542B",
  gt: "\u5927\u4E8E",
  gte: "\u5927\u4E8E\u7B49\u4E8E",
  lt: "\u5C0F\u4E8E",
  lte: "\u5C0F\u4E8E\u7B49\u4E8E",
  exists: "\u5B58\u5728"
};
var STATUS_LABEL2 = {
  running: "\u8FD0\u884C\u4E2D",
  "awaiting-human": "\u7B49\u5F85\u4EBA\u5DE5",
  "awaiting-event": "\u7B49\u5F85\u4E8B\u4EF6",
  completed: "\u5DF2\u5B8C\u6210",
  failed: "\u5931\u8D25",
  cancelled: "\u5DF2\u53D6\u6D88"
};
function normalizeFormFieldType(value2) {
  return FORM_FIELD_TYPES.includes(value2) ? value2 : "text";
}
function parseOptions(text) {
  return text.split("\n").map((line) => line.trim()).filter((line) => line !== "").map((line) => {
    const index2 = line.indexOf("=");
    if (index2 < 0) return { value: line, label: line };
    return {
      value: line.slice(0, index2).trim(),
      label: line.slice(index2 + 1).trim() || line.slice(0, index2).trim()
    };
  });
}
function optionsText(options) {
  return (options ?? []).map((option) => `${option.value}=${option.label}`).join("\n");
}
function StudioInspector(props) {
  const {
    workflow,
    node,
    validation,
    run,
    activeRun,
    saving,
    onUpdateNode,
    onDeleteNode,
    onUpdateWorkflow,
    onUpdateConfig,
    onDeleteWorkflow,
    onEditTool,
    onOpenRun,
    onOpenInbox,
    onClose,
    running,
    onRun,
    onCancelRun
  } = props;
  const [confirmDeleteNode, setConfirmDeleteNode] = (0, import_react11.useState)(false);
  const [confirmDeleteWorkflow, setConfirmDeleteWorkflow] = (0, import_react11.useState)(false);
  const type = node === void 0 ? void 0 : nodeTypeOf(node);
  const category = type === void 0 ? void 0 : CATEGORY_META[type.category];
  (0, import_react11.useEffect)(() => {
    setConfirmDeleteNode(false);
  }, [node?.id]);
  (0, import_react11.useEffect)(() => {
    setConfirmDeleteWorkflow(false);
  }, [workflow.id]);
  (0, import_react11.useEffect)(() => {
    if (!confirmDeleteNode) return;
    const timer2 = setTimeout(() => setConfirmDeleteNode(false), 4e3);
    return () => clearTimeout(timer2);
  }, [confirmDeleteNode]);
  (0, import_react11.useEffect)(() => {
    if (!confirmDeleteWorkflow) return;
    const timer2 = setTimeout(() => setConfirmDeleteWorkflow(false), 4e3);
    return () => clearTimeout(timer2);
  }, [confirmDeleteWorkflow]);
  if (node === void 0 || type === void 0 || category === void 0) {
    const categoryCounts = { source: 0, control: 0, action: 0 };
    for (const entry of workflow.nodes) {
      const entryType = nodeTypeOf(entry);
      if (entryType !== void 0) categoryCounts[entryType.category] += 1;
    }
    const runState = activeRun?.status ?? run?.status;
    const done = run === void 0 ? 0 : Object.values(run.nodes).filter((entry) => entry.status === "succeeded").length;
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("aside", { className: "tf-inspector tf-inspector--flow", "aria-label": "\u6D41\u7A0B\u8BBE\u7F6E", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("header", { className: "tf-inspector__head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "tf-inspector__eyebrow", children: "Workflow" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { children: "\u6D41\u7A0B\u8BBE\u7F6E" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `tf-badge tf-badge--${workflow.status}`, children: workflow.status === "published" ? `\u5DF2\u53D1\u5E03 v${workflow.publishedVersion ?? workflow.version}` : "\u8349\u7A3F" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "tf-inspector__close", onClick: onClose, "aria-label": "\u5173\u95ED\u6D41\u7A0B\u8BBE\u7F6E", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "close", size: 14 }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-inspector__scroll", children: [
        run !== void 0 || activeRun !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-run-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-run-card__top", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `tf-run-dot tf-run-dot--${runState ?? "idle"}` }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: runState === void 0 ? "\u6682\u65E0\u8FD0\u884C" : STATUS_LABEL2[runState] ?? runState }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: run === void 0 ? `${activeRun?.pendingTasks ?? 0} \u4E2A\u5F85\u5904\u7406\u4EFB\u52A1` : `${done}/${Object.keys(run.nodes).length} \u8282\u70B9\u5B8C\u6210` })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", onClick: onOpenRun, children: "\u8FD0\u884C\u65E5\u5FD7" })
          ] }),
          run !== void 0 && run.tasks.some((task) => task.status === "pending") && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "tf-run-card__inbox", onClick: onOpenInbox, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "inbox", size: 14 }),
            "\u6709 ",
            run.tasks.filter((task) => task.status === "pending").length,
            " \u4E2A\u4EBA\u5DE5\u4EFB\u52A1\u5F85\u5904\u7406"
          ] })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-empty-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "play", size: 18 }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: "\u8FD8\u6CA1\u6709\u8FD0\u884C\u8BB0\u5F55" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "\u4FDD\u5B58\u540E\u53EF\u8FD0\u884C\u5F53\u524D\u8349\u7A3F\uFF0C\u89C2\u5BDF\u6BCF\u4E2A\u8282\u70B9\u7684\u72B6\u6001\u3002" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-inspector__section", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-inspector__section-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u57FA\u672C\u4FE1\u606F" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "tf-num", children: [
              "v",
              workflow.version
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: "\u6D41\u7A0B\u540D\u79F0" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "input",
              {
                className: "tf-input",
                value: workflow.name,
                onChange: (event) => onUpdateWorkflow({ name: event.target.value }),
                maxLength: 120
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: "\u6D41\u7A0B\u8BF4\u660E" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "textarea",
              {
                className: "tf-textarea",
                rows: 3,
                value: workflow.description,
                onChange: (event) => onUpdateWorkflow({ description: event.target.value }),
                maxLength: 2e3,
                placeholder: "\u8FD9\u6761\u6D41\u7A0B\u89E3\u51B3\u4EC0\u4E48\u95EE\u9898\uFF1F"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ConfigEditor, { config: workflow.config, onChange: onUpdateConfig }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-inspector__section", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-inspector__section-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u6D41\u7A0B\u6982\u89C8" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-inspector__saving", children: saving ? "\u4FDD\u5B58\u4E2D\u2026" : "\u5DF2\u4FDD\u5B58" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-flow-stats", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { className: "tf-num", children: workflow.nodes.length }),
              "\u8282\u70B9"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { className: "tf-num", children: workflow.edges.length }),
              "\u8FDE\u7EBF"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { className: "tf-num", children: categoryCounts.source }),
              "\u4FE1\u6E90"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { className: "tf-num", children: categoryCounts.control }),
              "\u63A7\u5236"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { className: "tf-num", children: categoryCounts.action }),
              "\u52A8\u4F5C"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-validation", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-validation__head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: validation.ok ? "is-ok" : "is-warn", children: validation.ok ? "\u7ED3\u6784\u68C0\u67E5\u901A\u8FC7" : `${validation.errors.length} \u9879\u5F85\u4FEE\u6B63` }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: validation.ok ? "check" : "alert", size: 14 })
            ] }),
            !validation.ok && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("ul", { children: [
              validation.errors.slice(0, 5).map((error) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("li", { children: error }, error)),
              validation.errors.length > 5 && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
                "\u8FD8\u6709 ",
                validation.errors.length - 5,
                " \u9879\u2026"
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-inspector__section", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "tf-inspector__section-head", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u8FD0\u884C" }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "tf-inspector__note", children: "\u8FD0\u884C\u4F1A\u4F7F\u7528\u5F53\u524D\u8349\u7A3F\u7684\u5FEB\u7167\uFF0C\u7F16\u8F91\u4E0D\u4F1A\u5F71\u54CD\u5DF2\u5F00\u59CB\u7684\u5B9E\u4F8B\u3002\u4EBA\u5DE5\u4EFB\u52A1\u4F1A\u8FDB\u5165\u6536\u4EF6\u7BB1\uFF0C\u7B49\u5F85\u4E8B\u4EF6\u53EF\u5728\u8FD0\u884C\u9762\u677F\u6A21\u62DF\u5230\u8FBE\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-inspector__actions", children: [
            activeRun === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
              "button",
              {
                type: "button",
                className: "tf-button tf-button--primary",
                onClick: onRun,
                disabled: running || !validation.ok,
                title: validation.ok ? "\u8FD0\u884C\u5F53\u524D\u8349\u7A3F" : "\u5148\u4FEE\u6B63\u7ED3\u6784\u95EE\u9898",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "play", size: 14 }),
                  "\u8FD0\u884C\u6D41\u7A0B"
                ]
              }
            ) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "tf-button tf-button--danger", onClick: onCancelRun, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "cancel", size: 14 }),
              "\u53D6\u6D88\u8FD0\u884C"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "tf-button", onClick: onOpenInbox, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "inbox", size: 14 }),
              "\u4EBA\u5DE5\u6536\u4EF6\u7BB1"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-inspector__section tf-inspector__section--danger", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "tf-inspector__section-head", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u5220\u9664\u6D41\u7A0B" }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "tf-inspector__note", children: "\u5220\u9664\u540E\u6D41\u7A0B\u5B9A\u4E49\u4E0D\u53EF\u6062\u590D\uFF1B\u5DF2\u6709\u8FD0\u884C\u8BB0\u5F55\u4F1A\u4FDD\u7559\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
            "button",
            {
              type: "button",
              className: `tf-button tf-button--danger${confirmDeleteWorkflow ? " is-armed" : ""}`,
              onClick: () => {
                if (!confirmDeleteWorkflow) {
                  setConfirmDeleteWorkflow(true);
                  return;
                }
                onDeleteWorkflow();
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "trash", size: 14 }),
                confirmDeleteWorkflow ? "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u5220\u9664" : "\u5220\u9664\u8FD9\u4E2A\u6D41\u7A0B"
              ]
            }
          )
        ] })
      ] })
    ] });
  }
  const ports = portsForNode(node);
  const fields = node.fields;
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("aside", { className: "tf-inspector", "aria-label": "\u8282\u70B9\u68C0\u67E5\u5668", style: { "--tf-inspector-accent": category.accent }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("header", { className: "tf-inspector__head tf-inspector__head--node", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-inspector__node-icon", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: type.icon, size: 17 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-inspector__eyebrow", children: [
          category.label,
          " \xB7 ",
          type.mode
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { children: type.label })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "tf-inspector__close", onClick: onClose, "aria-label": "\u5173\u95ED\u8282\u70B9\u68C0\u67E5\u5668", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "close", size: 14 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-inspector__scroll", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "tf-inspector__type-desc", children: type.description }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-node-id tf-num", children: [
        "#",
        node.id
      ] }),
      node.tool !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-tool-summary", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: node.tool.icon, size: 14 }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: node.tool.name }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
            TOOL_HANDLER_LABELS[node.tool.handler],
            " \xB7 ",
            node.tool.parameters.length,
            " \u4E2A\u53C2\u6570 \xB7 ",
            node.tool.dryRun ? "\u9ED8\u8BA4\u8BD5\u8FD0\u884C" : "\u771F\u5B9E\u6267\u884C"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", onClick: () => onEditTool(node.tool), children: "\u7F16\u8F91\u5DE5\u5177" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-inspector__section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: "\u8282\u70B9\u6807\u9898" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "input",
            {
              className: "tf-input",
              value: node.title,
              maxLength: 160,
              onChange: (event) => onUpdateNode({ title: event.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-field", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: "\u8282\u70B9\u8BF4\u660E" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "textarea",
            {
              className: "tf-textarea",
              rows: 2,
              value: node.description,
              maxLength: 2e3,
              placeholder: "\u53EF\u9009\uFF0C\u5199\u7ED9\u7EF4\u62A4\u8005\u770B\u3002",
              onChange: (event) => onUpdateNode({ description: event.target.value })
            }
          )
        ] })
      ] }),
      type.fields.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-inspector__section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-inspector__section-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u8282\u70B9\u914D\u7F6E" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-inspector__saving", children: saving ? "\u4FDD\u5B58\u4E2D\u2026" : "" })
        ] }),
        type.fields.map((field2) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          NodeField,
          {
            field: field2,
            value: fields[field2.key],
            onChange: (value2) => onUpdateNode({ fields: { ...fields, [field2.key]: value2 } })
          },
          field2.key
        ))
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-inspector__section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "tf-inspector__section-head", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u8FDE\u63A5" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-port-summary", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u5165\u53E3" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: ports.inputs.length })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u51FA\u53E3" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("strong", { children: ports.outputs.length })
          ] }),
          ports.outputs.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "\u62D6\u62FD\u53F3\u4FA7\u5404\u5206\u652F\u7AEF\u53E3\uFF0C\u628A\u4E0D\u540C\u6761\u4EF6\u63A5\u5230\u4E0D\u540C\u8282\u70B9\u3002" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-inspector__section tf-inspector__section--danger", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "tf-inspector__section-head", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u5220\u9664\u8282\u70B9" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "button",
          {
            type: "button",
            className: `tf-button tf-button--danger${confirmDeleteNode ? " is-armed" : ""}`,
            onClick: () => {
              if (!confirmDeleteNode) {
                setConfirmDeleteNode(true);
                return;
              }
              onDeleteNode();
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "trash", size: 14 }),
              confirmDeleteNode ? "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u5220\u9664" : "\u5220\u9664\u8282\u70B9\u53CA\u5176\u8FDE\u7EBF"
            ]
          }
        )
      ] })
    ] })
  ] });
}
function ConfigEditor({
  config,
  onChange
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "tf-inspector__section", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-inspector__section-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u6D41\u7A0B\u914D\u7F6E" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-num", children: config.length })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "tf-inspector__note", children: [
      "\u8FD0\u884C\u5F00\u59CB\u65F6\u6CE8\u5165 ",
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: "config" }),
      "\uFF1B\u4FE1\u6E90/HTTP/\u6A21\u677F\u53EF\u7528 ",
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("code", { children: "{{config.key}}" }),
      " \u5F15\u7528\u3002"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-config-editor", children: [
      config.map((entry, index2) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-config-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "input",
          {
            className: "tf-input tf-input--mono",
            value: entry.key,
            placeholder: "key",
            "aria-label": "\u914D\u7F6E\u952E",
            onChange: (event) => onChange(config.map((item, position) => position === index2 ? { ...item, key: event.target.value } : item))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "input",
          {
            className: "tf-input",
            value: entry.value,
            placeholder: "value",
            "aria-label": "\u914D\u7F6E\u503C",
            onChange: (event) => onChange(config.map((item, position) => position === index2 ? { ...item, value: event.target.value } : item))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "button",
          {
            type: "button",
            onClick: () => onChange(config.filter((_item, position) => position !== index2)),
            "aria-label": "\u5220\u9664\u914D\u7F6E\u9879",
            children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "close", size: 12 })
          }
        )
      ] }, index2)),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "button",
        {
          type: "button",
          className: "tf-add-row",
          onClick: () => onChange([...config, { key: `config_${config.length + 1}`, value: "" }]),
          disabled: config.length >= 50,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "plus", size: 13 }),
            "\u6DFB\u52A0\u914D\u7F6E\u9879"
          ]
        }
      )
    ] })
  ] });
}
function NodeField({
  field: field2,
  value: value2,
  onChange
}) {
  if (field2.type === "branches") {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      BranchesEditor,
      {
        label: field2.label,
        help: field2.help,
        branches: parseBranches(value2),
        onChange
      }
    );
  }
  if (field2.type === "file") {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(FileField, { field: field2, value: value2, onChange });
  }
  if (field2.type === "form") {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      FormEditor,
      {
        label: field2.label,
        help: field2.help,
        fields: parseFormFields(value2),
        onChange
      }
    );
  }
  if (field2.type === "boolean") {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-field", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: field2.label }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "button",
        {
          type: "button",
          role: "switch",
          "aria-checked": value2 === true,
          className: `tf-switch${value2 === true ? " is-on" : ""}`,
          onClick: () => onChange(value2 !== true),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", {}),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("em", { children: value2 === true ? "\u5F00" : "\u5173" })
          ]
        }
      ),
      field2.help !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__help", children: field2.help })
    ] });
  }
  if (field2.type === "select") {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-field", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: field2.label }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "select",
        {
          className: "tf-select",
          value: String(value2 ?? ""),
          onChange: (event) => onChange(event.target.value),
          children: (field2.options ?? []).map((option) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: option.value, children: option.label }, option.value))
        }
      ),
      field2.help !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__help", children: field2.help })
    ] });
  }
  if (field2.type === "number") {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-field", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: field2.label }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "input",
        {
          className: "tf-input tf-num",
          type: "number",
          value: typeof value2 === "number" && Number.isFinite(value2) ? value2 : "",
          min: field2.min,
          max: field2.max,
          onChange: (event) => {
            const next = event.target.value === "" ? 0 : Number(event.target.value);
            onChange(Number.isFinite(next) ? next : 0);
          }
        }
      ),
      field2.help !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__help", children: field2.help })
    ] });
  }
  if (field2.type === "textarea") {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-field", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: field2.label }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "textarea",
        {
          className: "tf-textarea",
          rows: 3,
          value: typeof value2 === "string" ? value2 : "",
          placeholder: field2.placeholder,
          maxLength: 2e4,
          onChange: (event) => onChange(event.target.value)
        }
      ),
      field2.help !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__help", children: field2.help })
    ] });
  }
  if (field2.type === "date") {
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-field", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: field2.label }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        "input",
        {
          className: "tf-input",
          type: "date",
          value: typeof value2 === "string" ? value2 : "",
          onChange: (event) => onChange(event.target.value)
        }
      ),
      field2.help !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__help", children: field2.help })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-field", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: field2.label }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      "input",
      {
        className: "tf-input",
        value: typeof value2 === "string" ? value2 : "",
        placeholder: field2.placeholder,
        maxLength: 2e4,
        onChange: (event) => onChange(event.target.value)
      }
    ),
    field2.help !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__help", children: field2.help })
  ] });
}
function BranchesEditor({
  label: label2,
  help,
  branches,
  onChange
}) {
  const update = (index2, patch) => {
    onChange(branches.map((branch, current) => current === index2 ? { ...branch, ...patch } : branch));
  };
  const remove2 = (index2) => {
    onChange(branches.filter((_branch, current) => current !== index2));
  };
  const add = () => {
    const id2 = `branch-${crypto.randomUUID().slice(0, 6)}`;
    onChange([...branches, {
      id: id2,
      label: "\u65B0\u5206\u652F",
      field: "decision",
      operator: "equals",
      value: "",
      isDefault: branches.length === 0
    }]);
  };
  const setDefault = (index2, isDefault) => {
    onChange(branches.map((branch, current) => ({
      ...branch,
      isDefault: current === index2 ? isDefault : isDefault ? false : branch.isDefault
    })));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-field tf-field--editor", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: label2 }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-branches", children: [
      branches.map((branch, index2) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-branch-editor", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-branch-editor__top", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-branch-editor__index tf-num", children: String(index2 + 1).padStart(2, "0") }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "input",
            {
              className: "tf-input",
              value: branch.label,
              maxLength: 40,
              "aria-label": "\u5206\u652F\u540D\u79F0",
              onChange: (event) => update(index2, { label: event.target.value })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-branch-editor__default", title: "\u9ED8\u8BA4\u5206\u652F\u5FC5\u987B\u653E\u5728\u6700\u540E", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "input",
              {
                type: "checkbox",
                checked: branch.isDefault === true,
                onChange: (event) => setDefault(index2, event.target.checked)
              }
            ),
            "\u9ED8\u8BA4"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", onClick: () => remove2(index2), "aria-label": "\u5220\u9664\u5206\u652F", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "close", size: 12 }) })
        ] }),
        branch.isDefault !== true && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-branch-editor__rule", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "input",
            {
              className: "tf-input tf-input--mono",
              value: branch.field,
              placeholder: "decision",
              "aria-label": "\u5224\u65AD\u5B57\u6BB5",
              onChange: (event) => update(index2, { field: event.target.value })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "select",
            {
              className: "tf-select",
              value: branch.operator,
              "aria-label": "\u5224\u65AD\u65B9\u5F0F",
              onChange: (event) => update(index2, { operator: event.target.value }),
              children: BRANCH_OPERATORS.map((operator) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: operator, children: OPERATOR_LABELS[operator] }, operator))
            }
          ),
          branch.operator !== "exists" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "input",
            {
              className: "tf-input",
              value: branch.value,
              placeholder: "\u503C",
              "aria-label": "\u5224\u65AD\u503C",
              onChange: (event) => update(index2, { value: event.target.value })
            }
          )
        ] })
      ] }, branch.id)),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "tf-add-row", onClick: add, disabled: branches.length >= 8, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "plus", size: 13 }),
        "\u6DFB\u52A0\u5206\u652F"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__help", children: help ?? "\u6309\u987A\u5E8F\u5224\u65AD\uFF0C\u53EA\u8D70\u7B2C\u4E00\u4E2A\u547D\u4E2D\u7684\u5206\u652F\uFF1B\u6CA1\u6709\u547D\u4E2D\u65F6\u8D70\u9ED8\u8BA4\u5206\u652F\u3002" })
  ] });
}
function FormEditor({
  label: label2,
  help,
  fields,
  onChange
}) {
  const update = (index2, patch) => {
    onChange(fields.map((field2, current) => current === index2 ? { ...field2, ...patch } : field2));
  };
  const remove2 = (index2) => {
    onChange(fields.filter((_field, current) => current !== index2));
  };
  const add = () => {
    onChange([...fields, {
      key: `field_${fields.length + 1}`,
      label: "\u65B0\u5B57\u6BB5",
      type: "text"
    }]);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-field tf-field--editor", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: label2 }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-form-editor", children: [
      fields.map((field2, index2) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-form-editor__row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-form-editor__main", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "input",
            {
              className: "tf-input",
              value: field2.label,
              maxLength: 60,
              "aria-label": "\u5B57\u6BB5\u6807\u7B7E",
              onChange: (event) => update(index2, { label: event.target.value })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "input",
            {
              className: "tf-input tf-input--mono",
              value: field2.key,
              maxLength: 60,
              "aria-label": "\u5B57\u6BB5\u952E",
              onChange: (event) => update(index2, { key: event.target.value })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
            "select",
            {
              className: "tf-select",
              value: field2.type,
              "aria-label": "\u5B57\u6BB5\u7C7B\u578B",
              onChange: (event) => update(index2, { type: normalizeFormFieldType(event.target.value) }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: "text", children: "\u6587\u672C" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: "textarea", children: "\u591A\u884C" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: "number", children: "\u6570\u5B57" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: "date", children: "\u65E5\u671F" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: "select", children: "\u4E0B\u62C9" })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "tf-form-editor__required", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "input",
              {
                type: "checkbox",
                checked: field2.required === true,
                onChange: (event) => update(index2, { required: event.target.checked })
              }
            ),
            "\u5FC5\u586B"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", onClick: () => remove2(index2), "aria-label": "\u5220\u9664\u5B57\u6BB5", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "close", size: 12 }) })
        ] }),
        field2.type === "select" && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "textarea",
          {
            className: "tf-textarea tf-textarea--mono",
            rows: 2,
            value: optionsText(field2.options),
            placeholder: "\u6BCF\u884C\u4E00\u4E2A\uFF1A\u503C=\u663E\u793A\u540D",
            onChange: (event) => update(index2, { options: parseOptions(event.target.value) })
          }
        )
      ] }, index2)),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "tf-add-row", onClick: add, disabled: fields.length >= 24, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "plus", size: 13 }),
        "\u6DFB\u52A0\u8868\u5355\u5B57\u6BB5"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__help", children: help ?? "\u6536\u4EF6\u7BB1\u4F1A\u6309\u8FD9\u4E9B\u5B57\u6BB5\u751F\u6210\u8868\u5355\uFF1B\u5FC5\u586B\u9879\u4E0D\u586B\u5199\u5C31\u4E0D\u80FD\u63D0\u4EA4\u3002" })
  ] });
}
function FileField({
  field: field2,
  value: value2,
  onChange
}) {
  const inputRef = (0, import_react11.useRef)(null);
  const [busy, setBusy] = (0, import_react11.useState)(false);
  const [error, setError] = (0, import_react11.useState)();
  const current = value2 !== null && typeof value2 === "object" ? value2 : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "tf-field", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__label", children: field2.label }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      "input",
      {
        ref: inputRef,
        type: "file",
        accept: ".csv,.json,.txt,text/csv,application/json,text/plain",
        hidden: true,
        onChange: (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file === void 0) return;
          setBusy(true);
          setError(void 0);
          void uploadStudioFile(file).then((meta) => onChange({
            fileId: meta.id,
            fileName: meta.name,
            size: meta.size
          })).catch((cause) => {
            setError(cause instanceof Error ? cause.message : "\u4E0A\u4F20\u5931\u8D25");
          }).finally(() => setBusy(false));
        }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
      "button",
      {
        type: "button",
        className: `tf-file-picker${current === void 0 ? " is-empty" : ""}`,
        onClick: () => inputRef.current?.click(),
        disabled: busy,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(StudioIcon, { name: "file", size: 15 }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: busy ? "\u4E0A\u4F20\u4E2D\u2026" : current === void 0 ? "\u9009\u62E9 CSV / JSON \u6587\u4EF6" : current.fileName }),
          current !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("em", { children: formatBytes(current.size) })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "tf-field__help", children: error ?? field2.help ?? "\u6587\u4EF6\u4E0A\u4F20\u540E\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u8FD0\u884C\u6D41\u7A0B\u65F6\u8BFB\u53D6\u3002" })
  ] });
}
function formatBytes(value2) {
  if (value2 < 1024) return `${value2} B`;
  if (value2 < 1024 * 1024) return `${(value2 / 1024).toFixed(1)} KB`;
  return `${(value2 / 1024 / 1024).toFixed(1)} MB`;
}

// src/client/components/studio/StudioRail.tsx
var import_react12 = require("react");
var import_jsx_runtime8 = require("react/jsx-runtime");
var RUN_LABEL = {
  running: "\u8FD0\u884C\u4E2D",
  "awaiting-human": "\u5F85\u4EBA\u5DE5",
  "awaiting-event": "\u5F85\u4E8B\u4EF6",
  completed: "\u5DF2\u5B8C\u6210",
  failed: "\u5931\u8D25",
  cancelled: "\u5DF2\u53D6\u6D88"
};
function StudioRail({
  workflows,
  selectedId,
  runs,
  busy,
  onSelect,
  onCreate
}) {
  const [creating, setCreating] = (0, import_react12.useState)(false);
  const [name2, setName] = (0, import_react12.useState)("");
  const [query, setQuery] = (0, import_react12.useState)("");
  const [pending, setPending] = (0, import_react12.useState)(false);
  const latestRun = (0, import_react12.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    for (const run of runs) {
      if (!map.has(run.workflowId)) map.set(run.workflowId, run);
    }
    return map;
  }, [runs]);
  const filtered = workflows.filter((workflow) => query.trim() === "" || workflow.name.toLowerCase().includes(query.trim().toLowerCase()));
  const submit = async () => {
    const trimmed = name2.trim();
    if (trimmed === "" || pending) return;
    setPending(true);
    try {
      await onCreate(trimmed.slice(0, 120));
      setName("");
      setCreating(false);
    } catch {
    } finally {
      setPending(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("section", { className: "tf-wf-rail", "aria-label": "\u6D41\u7A0B\u5217\u8868", children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("header", { className: "tf-wf-rail__head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "tf-wf-rail__eyebrow", children: "Workflows" }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { children: "\u6D41\u7A0B" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "button",
        {
          type: "button",
          className: "tf-icon-button",
          onClick: () => setCreating((current) => !current),
          "aria-label": "\u65B0\u5EFA\u6D41\u7A0B",
          title: "\u65B0\u5EFA\u6D41\u7A0B",
          disabled: busy,
          children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StudioIcon, { name: creating ? "close" : "plus", size: 16 })
        }
      )
    ] }),
    creating && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "tf-wf-create", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "input",
        {
          autoFocus: true,
          className: "tf-input",
          value: name2,
          maxLength: 120,
          placeholder: "\u65B0\u6D41\u7A0B\u540D\u79F0",
          onChange: (event) => setName(event.target.value),
          onKeyDown: (event) => {
            if (event.key === "Enter") void submit();
            if (event.key === "Escape") setCreating(false);
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", onClick: () => void submit(), disabled: name2.trim() === "" || pending, children: pending ? "\u521B\u5EFA\u4E2D\u2026" : "\u521B\u5EFA" })
    ] }),
    workflows.length > 6 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { className: "tf-wf-rail__search", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StudioIcon, { name: "search", size: 13 }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "input",
        {
          value: query,
          onChange: (event) => setQuery(event.target.value),
          placeholder: "\u641C\u7D22\u6D41\u7A0B",
          "aria-label": "\u641C\u7D22\u6D41\u7A0B"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "tf-wf-rail__list", children: [
      filtered.map((workflow) => {
        const active = workflow.id === selectedId;
        const latest = latestRun.get(workflow.id);
        const runActive = latest !== void 0 && (latest.status === "running" || latest.status === "awaiting-human" || latest.status === "awaiting-event");
        return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
          "button",
          {
            type: "button",
            className: `tf-wf-row${active ? " is-active" : ""}`,
            "aria-current": active ? "true" : void 0,
            onClick: () => onSelect(workflow.id),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "tf-wf-row__mark", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: `tf-run-dot tf-run-dot--${latest?.status ?? "idle"}${runActive ? " is-pulse" : ""}` }) }),
              /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "tf-wf-row__body", children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "tf-wf-row__name", children: workflow.name }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "tf-wf-row__meta", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("em", { className: workflow.status === "published" ? "is-published" : "", children: workflow.status === "published" ? `\u5DF2\u53D1\u5E03 v${workflow.publishedVersion ?? workflow.version}` : "\u8349\u7A3F" }),
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "tf-num", children: [
                    workflow.nodes.length,
                    " \u8282\u70B9"
                  ] }),
                  latest !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: `tf-wf-row__run is-${latest.status}`, children: RUN_LABEL[latest.status] ?? latest.status })
                ] })
              ] })
            ]
          },
          workflow.id
        );
      }),
      filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "tf-wf-rail__empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(StudioIcon, { name: "search", size: 16 }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { children: "\u6CA1\u6709\u5339\u914D\u7684\u6D41\u7A0B" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("footer", { className: "tf-wf-rail__foot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { children: [
        workflows.length,
        " \u4E2A\u6D41\u7A0B"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u672C\u5730\u81EA\u52A8\u4FDD\u5B58" })
    ] })
  ] });
}

// src/client/components/studio/NodePalette.tsx
var import_react13 = require("react");
var import_jsx_runtime9 = require("react/jsx-runtime");
function NodePalette({ tools, onAdd: onAdd2, onNewTool, disabled = false }) {
  const [query, setQuery] = (0, import_react13.useState)("");
  const [domain, setDomain] = (0, import_react13.useState)("all");
  const [closed, setClosed] = (0, import_react13.useState)(() => /* @__PURE__ */ new Set());
  const customTypes = (0, import_react13.useMemo)(() => tools.map(toolNodeType), [tools]);
  const allTypes = (0, import_react13.useMemo)(() => [...NODE_TYPES, ...customTypes], [customTypes]);
  const filtered = (0, import_react13.useMemo)(() => {
    const needle = query.trim().toLowerCase();
    return allTypes.filter((type) => {
      if (domain === "tools" && type.trade !== true && type.customTool !== true) return false;
      if (needle === "") return true;
      return `${type.label} ${type.description} ${type.id}`.toLowerCase().includes(needle);
    });
  }, [allTypes, domain, query]);
  const toggle = (category) => {
    setClosed((current) => {
      const next = new Set(current);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  };
  const renderItem = (type) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
    "button",
    {
      type: "button",
      className: `tf-palette-item${type.available === false ? " is-planned" : ""}${type.customTool === true ? " is-tool" : ""}`,
      draggable: !disabled && type.available !== false,
      disabled: disabled || type.available === false,
      title: type.available === false ? `${type.description}\uFF08\u4E0B\u4E00\u9636\u6BB5\u5F00\u653E\uFF09` : type.description,
      onDragStart: (event) => {
        if (disabled || type.available === false) return;
        event.dataTransfer.setData("application/x-trade-flow-node", type.id);
        event.dataTransfer.effectAllowed = "copy";
      },
      onClick: () => {
        if (!disabled && type.available !== false) onAdd2(type.id);
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tf-palette-item__icon", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(StudioIcon, { name: type.icon, size: 15 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "tf-palette-item__body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "tf-palette-item__label", children: [
            type.label,
            type.customTool === true && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("em", { className: "is-tool", children: "\u5DE5\u5177" }),
            type.customTool !== true && type.trade === true && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("em", { children: "\u5185\u7F6E" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tf-palette-item__desc", children: type.description })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tf-palette-item__grip", "aria-hidden": "true", children: "\u22EE\u22EE" })
      ]
    },
    type.id
  );
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("section", { className: "tf-palette", "aria-label": "\u8282\u70B9\u5E93", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("header", { className: "tf-palette__head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "tf-palette__eyebrow", children: "Node library" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("h2", { className: "tf-palette__title", children: "\u8282\u70B9\u5E93" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tf-palette__count tf-num", children: filtered.length })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "tf-palette__hint", children: "\u62D6\u5165\u753B\u5E03\uFF0C\u6216\u5355\u51FB\u6DFB\u52A0\u3002\u4FE1\u6E90\u8D1F\u8D23\u8FDB\u5165\u548C\u8BFB\u53D6\u6570\u636E\uFF0C\u63A7\u5236\u8282\u70B9\u51B3\u5B9A\u201C\u600E\u4E48\u8D70\u201D\uFF0C\u52A8\u4F5C\u8282\u70B9\u51B3\u5B9A\u201C\u8C01\u6765\u505A\u201D\uFF1B\u53EF\u590D\u7528\u7684\u903B\u8F91\u653E\u8FDB\u81EA\u5B9A\u4E49\u5DE5\u5177\u3002" }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tf-palette__tools", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { className: "tf-palette__search", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(StudioIcon, { name: "search", size: 14 }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "input",
          {
            value: query,
            onChange: (event) => setQuery(event.target.value),
            placeholder: "\u641C\u7D22\u8282\u70B9\u6216\u5DE5\u5177",
            "aria-label": "\u641C\u7D22\u8282\u70B9"
          }
        ),
        query !== "" && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", onClick: () => setQuery(""), "aria-label": "\u6E05\u7A7A\u641C\u7D22", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(StudioIcon, { name: "close", size: 12 }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tf-palette__domain", role: "group", "aria-label": "\u8282\u70B9\u8303\u56F4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "button",
          {
            type: "button",
            className: domain === "all" ? "is-on" : "",
            onClick: () => setDomain("all"),
            children: "\u5168\u90E8"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          "button",
          {
            type: "button",
            className: domain === "tools" ? "is-on" : "",
            onClick: () => setDomain("tools"),
            children: "\u5DE5\u5177"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tf-palette__groups", children: [
      CATEGORY_ORDER.map((category) => {
        const meta = CATEGORY_META[category];
        const categoryItems = filtered.filter((type) => type.category === category);
        const regularItems = category === "action" ? categoryItems.filter((type) => type.trade !== true && type.customTool !== true) : categoryItems;
        const toolItems = category === "action" ? categoryItems.filter((type) => type.trade === true || type.customTool === true) : [];
        if (regularItems.length === 0 && toolItems.length === 0) return null;
        const isClosed = closed.has(category) && query.trim() === "";
        return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
          "section",
          {
            className: `tf-palette-group${isClosed ? " is-closed" : ""}`,
            style: { "--tf-palette-accent": meta.accent },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
                "button",
                {
                  type: "button",
                  className: "tf-palette-group__head",
                  onClick: () => toggle(category),
                  "aria-expanded": !isClosed,
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tf-palette-group__mark" }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "tf-palette-group__text", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tf-palette-group__title", children: meta.label }),
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tf-palette-group__eyebrow", children: meta.eyebrow })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "tf-palette-group__count tf-num", children: regularItems.length + toolItems.length }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: `tf-palette-group__chevron${isClosed ? "" : " is-open"}`, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(StudioIcon, { name: "chevron", size: 14 }) })
                  ]
                }
              ),
              !isClosed && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tf-palette-group__items", children: [
                regularItems.map(renderItem),
                category === "action" && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tf-palette-subgroup", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tf-palette-subgroup__head", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { children: [
                      "\u81EA\u5B9A\u4E49\u5DE5\u5177",
                      toolItems.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("b", { className: "tf-num", children: toolItems.length })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", onClick: onNewTool, title: "\u65B0\u5EFA\u81EA\u5B9A\u4E49\u5DE5\u5177", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(StudioIcon, { name: "plus", size: 12 }),
                      "\u65B0\u5EFA"
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "tf-palette-subgroup__hint", children: "\u628A\u91CD\u590D\u7684\u52A8\u4F5C\u903B\u8F91\u5B9A\u4E49\u6210\u53C2\u6570\u5316\u5DE5\u5177\uFF1B\u5916\u8D38\u7CFB\u5217\u662F\u5185\u7F6E\u5DE5\u5177\uFF0C\u53EF\u76F4\u63A5\u4F7F\u7528\u3002" }),
                  toolItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "tf-palette-subgroup__empty", onClick: onNewTool, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(StudioIcon, { name: "zap", size: 14 }),
                    "\u8FD8\u6CA1\u6709\u81EA\u5B9A\u4E49\u5DE5\u5177\uFF0C\u521B\u5EFA\u4E00\u4E2A"
                  ] }) : toolItems.map(renderItem)
                ] })
              ] })
            ]
          },
          category
        );
      }),
      filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "tf-palette__empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(StudioIcon, { name: "search", size: 18 }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { children: "\u6CA1\u6709\u5339\u914D\u7684\u8282\u70B9" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", onClick: () => {
          setQuery("");
          setDomain("all");
        }, children: "\u6E05\u9664\u7B5B\u9009" })
      ] })
    ] })
  ] });
}

// src/client/components/studio/RunDrawer.tsx
var import_react14 = require("react");

// src/shared/studio-data.ts
function isDatasetMeta(value2) {
  if (typeof value2 !== "object" || value2 === null) return false;
  const record = value2;
  return typeof record.id === "string" && typeof record.name === "string" && Array.isArray(record.columns) && Array.isArray(record.preview) && typeof record.rowCount === "number";
}

// src/client/components/studio/RunDrawer.tsx
var import_jsx_runtime10 = require("react/jsx-runtime");
var STATUS_LABEL3 = {
  running: "\u8FD0\u884C\u4E2D",
  "awaiting-human": "\u7B49\u5F85\u4EBA\u5DE5",
  "awaiting-event": "\u7B49\u5F85\u4E8B\u4EF6",
  completed: "\u5DF2\u5B8C\u6210",
  failed: "\u5931\u8D25",
  cancelled: "\u5DF2\u53D6\u6D88",
  pending: "\u5F85\u6267\u884C",
  succeeded: "\u5DF2\u5B8C\u6210",
  skipped: "\u5DF2\u8DF3\u8FC7"
};
var NODE_STATUS_LABEL = {
  pending: "\u5F85\u6267\u884C",
  running: "\u6267\u884C\u4E2D",
  "awaiting-human": "\u5F85\u4EBA\u5DE5",
  "awaiting-event": "\u5F85\u4E8B\u4EF6",
  succeeded: "\u5B8C\u6210",
  failed: "\u5931\u8D25",
  skipped: "\u8DF3\u8FC7",
  cancelled: "\u53D6\u6D88"
};
function duration(run) {
  const start2 = new Date(run.startedAt).getTime();
  const end = run.endedAt === null ? Date.now() : new Date(run.endedAt).getTime();
  if (Number.isNaN(start2) || Number.isNaN(end)) return "\u2014";
  const seconds = Math.max(0, Math.round((end - start2) / 1e3));
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}
function clock2(iso) {
  const date2 = new Date(iso);
  if (Number.isNaN(date2.getTime())) return "\u2014";
  return date2.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
function RunDrawer({
  run,
  open,
  onClose,
  onOpenInbox,
  onSelectNode,
  onReceiveWait
}) {
  const [payloads, setPayloads] = (0, import_react14.useState)({});
  const [busy, setBusy] = (0, import_react14.useState)();
  const [errors, setErrors] = (0, import_react14.useState)({});
  const pendingWaits = (0, import_react14.useMemo)(
    () => run?.waits.filter((wait) => wait.status === "pending") ?? [],
    [run]
  );
  const pendingTasks = (0, import_react14.useMemo)(
    () => run?.tasks.filter((task) => task.status === "pending") ?? [],
    [run]
  );
  (0, import_react14.useEffect)(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);
  if (!open) return null;
  const receive = async (nodeId, eventKey) => {
    if (busy !== void 0) return;
    const raw = payloads[nodeId] ?? "{}";
    let payload;
    try {
      const parsed = JSON.parse(raw);
      payload = typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? parsed : { value: parsed };
    } catch {
      setErrors((current) => ({ ...current, [nodeId]: "\u4E0D\u662F\u6709\u6548\u7684 JSON" }));
      return;
    }
    setBusy(nodeId);
    setErrors((current) => {
      const next = { ...current };
      delete next[nodeId];
      return next;
    });
    try {
      await onReceiveWait(nodeId, payload);
    } catch (cause) {
      setErrors((current) => ({
        ...current,
        [nodeId]: cause instanceof Error ? cause.message : `\u4E8B\u4EF6 ${eventKey} \u63D0\u4EA4\u5931\u8D25`
      }));
    } finally {
      setBusy(void 0);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("section", { className: "tf-rundrawer", "aria-label": "\u8FD0\u884C\u9762\u677F", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("header", { className: "tf-rundrawer__head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundrawer__title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: `tf-run-dot tf-run-dot--${run?.status ?? "idle"}${run?.status === "running" ? " is-pulse" : ""}` }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: run === void 0 ? "\u8FD0\u884C\u9762\u677F" : STATUS_LABEL3[run.status] ?? run.status }),
        run !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "tf-rundrawer__meta", children: [
          run.workflowName,
          " \xB7 v",
          run.workflowVersion,
          " \xB7 ",
          duration(run)
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundrawer__acts", children: [
        pendingTasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "tf-rundrawer__inbox", onClick: onOpenInbox, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: "inbox", size: 13 }),
          pendingTasks.length,
          " \u4E2A\u4EFB\u52A1"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "tf-icon-button", onClick: onClose, "aria-label": "\u6536\u8D77\u8FD0\u884C\u9762\u677F", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: "chevron", size: 15 }) })
      ] })
    ] }),
    run === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundrawer__empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: "play", size: 20 }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: "\u8FD8\u6CA1\u6709\u9009\u4E2D\u7684\u8FD0\u884C" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { children: "\u70B9\u51FB\u201C\u8FD0\u884C\u6D41\u7A0B\u201D\u540E\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A\u6BCF\u4E2A\u8282\u70B9\u4E0E\u65E5\u5FD7\u3002" })
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundrawer__body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("section", { className: "tf-rundrawer__nodes", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "tf-rundrawer__section-label", children: "\u8282\u70B9" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "tf-rundrawer__node-list", children: run.graph.nodes.map((node) => {
          const state = run.nodes[node.id];
          const type = nodeTypeOf(node);
          if (state === void 0) return null;
          return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
            "button",
            {
              type: "button",
              className: `tf-run-node is-${state.status}`,
              onClick: () => onSelectNode(node.id),
              title: state.error ?? void 0,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: `tf-run-node__dot is-${state.status}` }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tf-run-node__icon", style: { color: type?.accent }, children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: type?.icon ?? "stop", size: 13 }) }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tf-run-node__title", children: node.title }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tf-run-node__status", children: NODE_STATUS_LABEL[state.status] ?? state.status }),
                state.attempts > 1 && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "tf-run-node__attempt tf-num", children: [
                  "\xD7",
                  state.attempts
                ] })
              ]
            },
            node.id
          );
        }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("section", { className: "tf-rundrawer__events", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundrawer__section-label", children: [
          "\u4E8B\u4EF6\u4E0E\u4EFB\u52A1",
          pendingWaits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { children: [
            pendingWaits.length,
            " \u4E2A\u7B49\u5F85"
          ] })
        ] }),
        pendingWaits.length === 0 && pendingTasks.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "tf-rundrawer__hint", children: "\u5F53\u524D\u6CA1\u6709\u7B49\u5F85\u4E2D\u7684\u4E8B\u4EF6\u6216\u4EBA\u5DE5\u4EFB\u52A1\u3002" }),
        pendingWaits.map((wait) => {
          const node = run.graph.nodes.find((entry) => entry.id === wait.nodeId);
          return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-wait-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-wait-card__head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: "pause", size: 13 }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: node?.title ?? wait.nodeId }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("code", { children: wait.eventKey })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
              "textarea",
              {
                className: "tf-textarea tf-textarea--mono",
                rows: 2,
                value: payloads[wait.nodeId] ?? "{}",
                "aria-label": `\u4E8B\u4EF6 ${wait.eventKey} \u7684\u6570\u636E`,
                onChange: (event) => setPayloads((current) => ({ ...current, [wait.nodeId]: event.target.value }))
              }
            ),
            errors[wait.nodeId] !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tf-wait-card__error", children: errors[wait.nodeId] }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
              "button",
              {
                type: "button",
                className: "tf-button tf-button--small",
                disabled: busy !== void 0,
                onClick: () => void receive(wait.nodeId, wait.eventKey),
                children: busy === wait.nodeId ? "\u63D0\u4EA4\u4E2D\u2026" : "\u6A21\u62DF\u4E8B\u4EF6\u5230\u8FBE"
              }
            )
          ] }, wait.nodeId);
        }),
        pendingTasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "tf-run-task", onClick: onOpenInbox, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tf-inbox-item__mode is-human", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: "user", size: 13 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: task.nodeTitle }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("em", { children: task.mode === "approval" ? "\u7B49\u5F85\u5BA1\u6279" : "\u7B49\u5F85\u586B\u5199" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: "chevron", size: 13 })
        ] }, task.id)),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "tf-rundrawer__section-label tf-rundrawer__section-label--spaced", children: "\u6570\u636E\u4E0E\u4EA7\u7269" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(RunData, { run })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("section", { className: "tf-rundrawer__logs", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "tf-rundrawer__section-label", children: "\u65E5\u5FD7" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "tf-runlogs", children: run.logs.slice(-80).map((log, index2) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: `tf-runlog is-${log.level}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("time", { className: "tf-num", children: clock2(log.at) }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: log.text })
        ] }, `${log.at}-${index2}`)) })
      ] })
    ] })
  ] });
}
function RunData({ run }) {
  const datasets = /* @__PURE__ */ new Map();
  const artifacts = /* @__PURE__ */ new Map();
  for (const node of run.graph.nodes) {
    const output = run.nodes[node.id]?.output;
    if (!isRecord(output)) continue;
    if (isDatasetMeta(output.dataset) && !datasets.has(output.dataset.id)) {
      datasets.set(output.dataset.id, { node, meta: output.dataset });
    }
    if (isRecord(output.artifact) && typeof output.artifact.name === "string" && !artifacts.has(output.artifact.name)) {
      artifacts.set(output.artifact.name, {
        node,
        meta: output.artifact
      });
    }
  }
  if (datasets.size === 0 && artifacts.size === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("p", { className: "tf-rundrawer__hint", children: "\u8FD0\u884C\u4FE1\u6E90\u6216\u5BFC\u51FA\u52A8\u4F5C\u540E\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A\u6570\u636E\u96C6\u4E0E\u4EA7\u7269\u6587\u4EF6\u3002" });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundata", children: [
    [...datasets.values()].map((entry) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundata__item", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundata__head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: "package", size: 13 }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: entry.node.title })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-dataset", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-dataset__meta", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: entry.meta.name }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "tf-num", children: [
            entry.meta.rowCount,
            " \u884C \xB7 ",
            entry.meta.columns.length,
            " \u5217",
            entry.meta.truncated ? " \xB7 \u5DF2\u622A\u65AD" : ""
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "tf-dataset__table-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("table", { className: "tf-dataset__table", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("tr", { children: entry.meta.columns.slice(0, 6).map((column) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("th", { children: column.label }, column.key)) }) }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("tbody", { children: entry.meta.preview.slice(0, 4).map((row, rowIndex) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("tr", { children: entry.meta.columns.slice(0, 6).map((column) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("td", { children: formatCell(row[column.key]) }, column.key)) }, rowIndex)) })
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "tf-dataset__source", children: entry.meta.source })
      ] })
    ] }, entry.meta.id)),
    [...artifacts.values()].map((entry) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundata__item", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "tf-rundata__head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: "file", size: 13 }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: entry.node.title })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
        "a",
        {
          className: "tf-artifact",
          href: `/${studioArtifactRoute(run.id, entry.meta.name)}`,
          download: true,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(StudioIcon, { name: "file", size: 13 }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: entry.meta.name }),
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("em", { children: formatBytes2(entry.meta.size) })
          ]
        }
      )
    ] }, entry.meta.name))
  ] });
}
function formatCell(value2) {
  if (value2 === null || value2 === void 0) return "";
  if (typeof value2 === "object") return JSON.stringify(value2);
  const text = String(value2);
  return text.length > 40 ? `${text.slice(0, 39)}\u2026` : text;
}
function formatBytes2(value2) {
  if (value2 < 1024) return `${value2} B`;
  if (value2 < 1024 * 1024) return `${(value2 / 1024).toFixed(1)} KB`;
  return `${(value2 / 1024 / 1024).toFixed(1)} MB`;
}

// src/client/components/studio/TaskInbox.tsx
var import_react15 = require("react");
var import_jsx_runtime11 = require("react/jsx-runtime");
function initialValues(form) {
  const values = {};
  for (const field2 of form) {
    values[field2.key] = field2.type === "select" ? field2.options?.[0]?.value ?? "" : "";
  }
  return values;
}
function formatPayload(value2) {
  if (typeof value2 !== "object" || value2 === null) {
    return [{ key: "value", text: formatValue(value2) }];
  }
  return Object.entries(value2).slice(0, 10).map(([key, entry]) => ({ key, text: formatValue(entry) }));
}
function formatValue(value2) {
  if (value2 === null || value2 === void 0) return "\u2014";
  if (typeof value2 === "string") return value2.length > 90 ? `${value2.slice(0, 89)}\u2026` : value2;
  if (typeof value2 === "number" || typeof value2 === "boolean") return String(value2);
  if (Array.isArray(value2)) return `${value2.length} \u9879`;
  return JSON.stringify(value2).slice(0, 90);
}
function age(iso) {
  const created = new Date(iso).getTime();
  if (Number.isNaN(created)) return "";
  const seconds = Math.max(0, Math.floor((Date.now() - created) / 1e3));
  if (seconds < 60) return `${seconds} \u79D2\u524D`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} \u5206\u949F\u524D`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} \u5C0F\u65F6\u524D`;
  return `${Math.floor(seconds / 86400)} \u5929\u524D`;
}
function TaskInbox({ tasks, open, onClose, onDecide }) {
  const [selectedId, setSelectedId] = (0, import_react15.useState)();
  const [values, setValues] = (0, import_react15.useState)({});
  const [note, setNote] = (0, import_react15.useState)("");
  const [busy, setBusy] = (0, import_react15.useState)();
  const [error, setError] = (0, import_react15.useState)();
  const [details, setDetails] = (0, import_react15.useState)([]);
  const selected2 = (0, import_react15.useMemo)(() => {
    if (tasks.length === 0) return void 0;
    return tasks.find((task) => task.id === selectedId) ?? tasks[0];
  }, [selectedId, tasks]);
  (0, import_react15.useEffect)(() => {
    if (selected2 === void 0) {
      setValues({});
      setNote("");
      return;
    }
    setValues(initialValues(selected2.form));
    setNote("");
    setError(void 0);
    setDetails([]);
  }, [selected2?.id]);
  (0, import_react15.useEffect)(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);
  if (!open) return null;
  const decide = async (decision) => {
    if (selected2 === void 0 || busy !== void 0) return;
    const missing = selected2.form.filter((field2) => field2.required === true).filter((field2) => (values[field2.key] ?? "").trim() === "");
    if (missing.length > 0) {
      setError("\u8FD8\u6709\u5FC5\u586B\u9879\u6CA1\u6709\u586B\u5199");
      setDetails(missing.map((field2) => field2.label));
      return;
    }
    const payload = {};
    for (const field2 of selected2.form) {
      const raw = values[field2.key] ?? "";
      if (raw.trim() === "") continue;
      payload[field2.key] = field2.type === "number" ? Number(raw) : raw;
    }
    setBusy(decision);
    setError(void 0);
    setDetails([]);
    try {
      await onDecide(selected2, decision, payload, note);
      setSelectedId(void 0);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "\u63D0\u4EA4\u5931\u8D25");
      const maybeDetails = cause.details;
      if (maybeDetails !== void 0) setDetails(maybeDetails);
    } finally {
      setBusy(void 0);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "tf-inbox-overlay", role: "presentation", onMouseDown: (event) => {
    if (event.target === event.currentTarget) onClose();
  }, children: /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { className: "tf-inbox", role: "dialog", "aria-modal": "true", "aria-label": "\u4EBA\u5DE5\u6536\u4EF6\u7BB1", children: [
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("header", { className: "tf-inbox__head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "tf-inbox__eyebrow", children: "Human in the loop" }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("h2", { children: [
          "\u4EBA\u5DE5\u6536\u4EF6\u7BB1 ",
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "tf-num", children: tasks.length })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { type: "button", className: "tf-icon-button", onClick: onClose, "aria-label": "\u5173\u95ED\u6536\u4EF6\u7BB1", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(StudioIcon, { name: "close", size: 17 }) })
    ] }),
    tasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "tf-inbox__empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "tf-inbox__empty-icon", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(StudioIcon, { name: "check", size: 24 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h3", { children: "\u6CA1\u6709\u5F85\u5904\u7406\u7684\u4EFB\u52A1" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { children: "\u8FD0\u884C\u6D41\u7A0B\u540E\uFF0C\u9700\u8981\u4EBA\u5DE5\u586B\u5199\u6216\u5BA1\u6279\u7684\u8282\u70B9\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002" }),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("button", { type: "button", className: "tf-button", onClick: onClose, children: "\u8FD4\u56DE\u753B\u5E03" })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "tf-inbox__body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("aside", { className: "tf-inbox__list", children: tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(
        "button",
        {
          type: "button",
          className: `tf-inbox-item${task.id === selected2?.id ? " is-active" : ""}`,
          onClick: () => setSelectedId(task.id),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: `tf-inbox-item__mode is-${task.mode}`, children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(StudioIcon, { name: task.mode === "approval" ? "check" : "user", size: 13 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { className: "tf-inbox-item__body", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "tf-inbox-item__title", children: task.nodeTitle }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "tf-inbox-item__meta", children: task.workflowName }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "tf-inbox-item__time", children: age(task.createdAt) })
            ] })
          ]
        },
        task.id
      )) }),
      selected2 !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "tf-inbox__detail", children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "tf-inbox__detail-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "tf-inbox__eyebrow", children: [
              selected2.mode === "approval" ? "Approval" : "Input task",
              " \xB7 ",
              selected2.workflowName
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("h3", { children: selected2.nodeTitle })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: `tf-task-mode tf-task-mode--${selected2.mode}`, children: selected2.mode === "approval" ? "\u5BA1\u6279" : "\u586B\u5199" })
        ] }),
        selected2.instructions.trim() !== "" && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { className: "tf-inbox__instructions", children: selected2.instructions }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "tf-inbox__scroll", children: [
          formatPayload(selected2.payload).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("section", { className: "tf-inbox__payload", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "tf-inbox__payload-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: "\u4E0A\u6E38\u6570\u636E" }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("details", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("summary", { children: "\u539F\u59CB JSON" }),
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("pre", { children: JSON.stringify(selected2.payload, null, 2) })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "tf-payload-grid", children: formatPayload(selected2.payload).map((entry) => /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: entry.key }),
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: entry.text })
            ] }, entry.key)) })
          ] }),
          selected2.form.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("section", { className: "tf-inbox__form", children: selected2.form.map((field2) => /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
            TaskField,
            {
              field: field2,
              value: values[field2.key] ?? "",
              onChange: (value2) => setValues((current) => ({ ...current, [field2.key]: value2 }))
            },
            field2.key
          )) }),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("label", { className: "tf-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { className: "tf-field__label", children: [
              "\u5904\u7406\u5907\u6CE8",
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("em", { children: selected2.mode === "approval" ? "\u53EF\u5199\u5BA1\u6279\u610F\u89C1" : "\u53EF\u9009" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
              "textarea",
              {
                className: "tf-textarea",
                rows: 3,
                value: note,
                maxLength: 4e3,
                placeholder: "\u5199\u7ED9\u4E0B\u4E00\u4F4D\u5904\u7406\u4EBA\u770B\u3002",
                onChange: (event) => setNote(event.target.value)
              }
            )
          ] }),
          error !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "tf-inbox__error", role: "alert", children: [
            /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(StudioIcon, { name: "alert", size: 15 }),
            /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("strong", { children: error }),
              details.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { children: details.join("\u3001") })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("footer", { className: "tf-inbox__actions", children: selected2.mode === "approval" ? /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(import_jsx_runtime11.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
            "button",
            {
              type: "button",
              className: "tf-button tf-button--danger",
              disabled: busy !== void 0,
              onClick: () => void decide("rejected"),
              children: busy === "rejected" ? "\u9000\u56DE\u4E2D\u2026" : "\u9000\u56DE\u4FEE\u6539"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(
            "button",
            {
              type: "button",
              className: "tf-button tf-button--primary",
              disabled: busy !== void 0,
              onClick: () => void decide("approved"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(StudioIcon, { name: "check", size: 14 }),
                busy === "approved" ? "\u63D0\u4EA4\u4E2D\u2026" : "\u6279\u51C6\u901A\u8FC7"
              ]
            }
          )
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(
          "button",
          {
            type: "button",
            className: "tf-button tf-button--primary",
            disabled: busy !== void 0,
            onClick: () => void decide("submitted"),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(StudioIcon, { name: "check", size: 14 }),
              busy === "submitted" ? "\u63D0\u4EA4\u4E2D\u2026" : "\u63D0\u4EA4\u4EFB\u52A1"
            ]
          }
        ) })
      ] })
    ] })
  ] }) });
}
function TaskField({
  field: field2,
  value: value2,
  onChange
}) {
  const label2 = /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("span", { className: "tf-field__label", children: [
    field2.label,
    field2.required === true && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("em", { className: "is-required", children: "\u5FC5\u586B" })
  ] });
  if (field2.type === "textarea") {
    return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("label", { className: "tf-field", children: [
      label2,
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        "textarea",
        {
          className: "tf-textarea",
          rows: 3,
          value: value2,
          placeholder: field2.placeholder,
          onChange: (event) => onChange(event.target.value)
        }
      )
    ] });
  }
  if (field2.type === "select") {
    return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("label", { className: "tf-field", children: [
      label2,
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("select", { className: "tf-select", value: value2, onChange: (event) => onChange(event.target.value), children: (field2.options ?? []).map((option) => /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("option", { value: option.value, children: option.label }, option.value)) })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("label", { className: "tf-field", children: [
    label2,
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
      "input",
      {
        className: "tf-input",
        type: field2.type === "number" ? "number" : field2.type === "date" ? "date" : "text",
        value: value2,
        placeholder: field2.placeholder,
        onChange: (event) => onChange(event.target.value)
      }
    )
  ] });
}

// src/client/components/studio/ToolEditorDialog.tsx
var import_react16 = require("react");
var import_jsx_runtime12 = require("react/jsx-runtime");
var PARAM_TYPES = [
  { value: "text", label: "\u6587\u672C" },
  { value: "textarea", label: "\u591A\u884C\u6587\u672C" },
  { value: "number", label: "\u6570\u5B57" },
  { value: "date", label: "\u65E5\u671F" }
];
var DEFAULT_PARAMS = [
  { key: "message", label: "\u8F93\u5165\u5185\u5BB9", type: "text", required: false }
];
function ToolEditorDialog({ open, initial, tools, onClose, onSave }) {
  const [name2, setName] = (0, import_react16.useState)("");
  const [description, setDescription] = (0, import_react16.useState)("");
  const [icon, setIcon] = (0, import_react16.useState)("zap");
  const [handler, setHandler] = (0, import_react16.useState)("log");
  const [messageTemplate, setMessageTemplate] = (0, import_react16.useState)("{{message}}");
  const [promptTemplate, setPromptTemplate] = (0, import_react16.useState)("");
  const [method, setMethod] = (0, import_react16.useState)("POST");
  const [urlTemplate, setUrlTemplate] = (0, import_react16.useState)("");
  const [bodyTemplate, setBodyTemplate] = (0, import_react16.useState)("");
  const [dryRun, setDryRun] = (0, import_react16.useState)(true);
  const [parameters, setParameters] = (0, import_react16.useState)(DEFAULT_PARAMS);
  const [errors, setErrors] = (0, import_react16.useState)([]);
  (0, import_react16.useEffect)(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setDescription(initial?.description ?? "");
    setIcon(initial?.icon ?? "zap");
    setHandler(initial?.handler ?? "log");
    setMessageTemplate(initial?.messageTemplate ?? "{{message}}");
    setPromptTemplate(initial?.promptTemplate ?? "");
    setMethod(initial?.method ?? "POST");
    setUrlTemplate(initial?.urlTemplate ?? "");
    setBodyTemplate(initial?.bodyTemplate ?? "");
    setDryRun(initial?.dryRun ?? true);
    setParameters(initial === void 0 ? DEFAULT_PARAMS : [...initial.parameters]);
    setErrors([]);
  }, [initial, open]);
  (0, import_react16.useEffect)(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, open]);
  if (!open) return null;
  const updateParameter = (index2, patch) => {
    setParameters((current) => current.map((parameter, position) => position === index2 ? { ...parameter, ...patch } : parameter));
  };
  const removeParameter = (index2) => {
    setParameters((current) => current.filter((_parameter, position) => position !== index2));
  };
  const addParameter = () => {
    const key = `param_${parameters.length + 1}`;
    setParameters((current) => [...current, { key, label: "\u65B0\u53C2\u6570", type: "text" }]);
  };
  const save = () => {
    const now2 = (/* @__PURE__ */ new Date()).toISOString();
    let id2 = initial?.id ?? `tool-${crypto.randomUUID().slice(0, 8)}`;
    if (initial === void 0) {
      while (tools.some((tool) => tool.id === id2)) id2 = `tool-${crypto.randomUUID().slice(0, 8)}`;
    }
    const parsed = normalizeCustomTool({
      id: id2,
      name: name2,
      description,
      icon,
      handler,
      parameters,
      messageTemplate,
      promptTemplate,
      method,
      urlTemplate,
      bodyTemplate,
      dryRun,
      version: (initial?.version ?? 0) + 1,
      createdAt: initial?.createdAt ?? now2,
      updatedAt: now2
    });
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    if (handler === "http" && urlTemplate.trim() === "") {
      setErrors(["HTTP \u5DE5\u5177\u9700\u8981\u586B\u5199 URL \u6A21\u677F"]);
      return;
    }
    for (const parameter of parameters) {
      if (parameter.key.trim() === "" || parameter.label.trim() === "") {
        setErrors(["\u53C2\u6570\u9700\u8981\u540C\u65F6\u586B\u5199\u6807\u7B7E\u548C\u952E"]);
        return;
      }
    }
    const uniqueKeys = new Set(parameters.map((parameter) => parameter.key.trim()));
    if (uniqueKeys.size !== parameters.length) {
      setErrors(["\u53C2\u6570\u952E\u4E0D\u80FD\u91CD\u590D"]);
      return;
    }
    onSave(parsed.value);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
    "div",
    {
      className: "tf-inbox-overlay",
      role: "presentation",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose();
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("section", { className: "tf-tool-dialog", role: "dialog", "aria-modal": "true", "aria-label": initial === void 0 ? "\u65B0\u5EFA\u81EA\u5B9A\u4E49\u5DE5\u5177" : "\u7F16\u8F91\u81EA\u5B9A\u4E49\u5DE5\u5177", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("header", { className: "tf-inbox__head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "tf-inbox__eyebrow", children: "Execution tool" }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("h2", { children: initial === void 0 ? "\u65B0\u5EFA\u81EA\u5B9A\u4E49\u5DE5\u5177" : "\u7F16\u8F91\u81EA\u5B9A\u4E49\u5DE5\u5177" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("button", { type: "button", className: "tf-icon-button", onClick: onClose, "aria-label": "\u5173\u95ED\u5DE5\u5177\u7F16\u8F91\u5668", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(StudioIcon, { name: "close", size: 17 }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-tool-dialog__body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-tool-dialog__left", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("section", { className: "tf-inspector__section", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "tf-inspector__section-head", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "\u5DE5\u5177\u8EAB\u4EFD" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "\u5DE5\u5177\u540D\u79F0" }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                  "input",
                  {
                    className: "tf-input",
                    value: name2,
                    maxLength: 80,
                    placeholder: "\u4F8B\u5982\uFF1A\u67E5\u8BE2\u8D27\u4EE3\u62A5\u4EF7",
                    onChange: (event) => setName(event.target.value)
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "\u8BF4\u660E" }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                  "textarea",
                  {
                    className: "tf-textarea",
                    rows: 2,
                    value: description,
                    maxLength: 600,
                    placeholder: "\u8FD9\u4E2A\u5DE5\u5177\u505A\u4EC0\u4E48\u3001\u4F55\u65F6\u4F7F\u7528\u3002",
                    onChange: (event) => setDescription(event.target.value)
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-tool-row", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "\u56FE\u6807" }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "tf-tool-icon-select", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-tool-icon-preview", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(StudioIcon, { name: icon, size: 15 }) }),
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                      "select",
                      {
                        className: "tf-select",
                        value: icon,
                        onChange: (event) => setIcon(event.target.value),
                        children: TOOL_ICON_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("option", { value: option, children: option }, option))
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "\u6267\u884C\u65B9\u5F0F" }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                    "select",
                    {
                      className: "tf-select",
                      value: handler,
                      onChange: (event) => setHandler(event.target.value),
                      children: TOOL_HANDLERS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("option", { value: option, children: TOOL_HANDLER_LABELS[option] }, option))
                    }
                  )
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("section", { className: "tf-inspector__section", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className: "tf-inspector__section-head", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "\u6267\u884C\u5B9E\u73B0" }) }),
              handler === "log" && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "\u65E5\u5FD7\u6A21\u677F" }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                  "textarea",
                  {
                    className: "tf-textarea tf-textarea--mono",
                    rows: 4,
                    value: messageTemplate,
                    onChange: (event) => setMessageTemplate(event.target.value)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "tf-field__help", children: [
                  "\u4F7F\u7528 ",
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("code", { children: "{{\u53C2\u6570\u952E}}" }),
                  " \u5F15\u7528\u8282\u70B9\u8F93\u5165\uFF0C\u4F8B\u5982 ",
                  "{{message}}",
                  "\u3002"
                ] })
              ] }),
              handler === "http" && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(import_jsx_runtime12.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-tool-row", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "\u65B9\u6CD5" }),
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                      "select",
                      {
                        className: "tf-select",
                        value: method,
                        onChange: (event) => setMethod(event.target.value),
                        children: ["GET", "POST", "PUT", "PATCH", "DELETE"].map((option) => /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("option", { value: option, children: option }, option))
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "\u8BD5\u8FD0\u884C" }),
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(
                      "button",
                      {
                        type: "button",
                        role: "switch",
                        "aria-checked": dryRun,
                        className: `tf-switch${dryRun ? " is-on" : ""}`,
                        onClick: () => setDryRun((value2) => !value2),
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", {}),
                          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("em", {})
                        ]
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "URL \u6A21\u677F" }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                    "input",
                    {
                      className: "tf-input tf-input--mono",
                      value: urlTemplate,
                      placeholder: "https://internal.example/api/{{id}}",
                      onChange: (event) => setUrlTemplate(event.target.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "\u8BF7\u6C42\u4F53\u6A21\u677F" }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                    "textarea",
                    {
                      className: "tf-textarea tf-textarea--mono",
                      rows: 4,
                      value: bodyTemplate,
                      placeholder: '{"customer":"{{customer}}"}',
                      onChange: (event) => setBodyTemplate(event.target.value)
                    }
                  )
                ] })
              ] }),
              handler === "agent" && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__label", children: "Agent \u63D0\u793A\u8BCD\u6A21\u677F" }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                  "textarea",
                  {
                    className: "tf-textarea tf-textarea--mono",
                    rows: 5,
                    value: promptTemplate,
                    placeholder: "\u6839\u636E {{message}} \u7ED9\u51FA\u4E0B\u4E00\u6B65\u5EFA\u8BAE\u3002",
                    onChange: (event) => setPromptTemplate(event.target.value)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { className: "tf-field__help", children: "\u5F53\u524D\u7248\u672C\u7528\u672C\u5730\u6A21\u62DF\u5668\u6267\u884C\uFF0C\u4E0D\u4F1A\u8C03\u7528\u771F\u5B9E\u6A21\u578B\u3002" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-tool-dialog__right", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("section", { className: "tf-inspector__section", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-inspector__section-head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: "\u53C2\u6570" }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("span", { className: "tf-num", children: [
                  parameters.length,
                  "/16"
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("p", { className: "tf-inspector__note", children: [
                "\u53C2\u6570\u4F1A\u51FA\u73B0\u5728\u8282\u70B9\u914D\u7F6E\u91CC\uFF0C\u4E5F\u80FD\u5728\u6A21\u677F\u4E2D\u7528 ",
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("code", { children: "{{\u952E}}" }),
                " \u5F15\u7528\u3002"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-tool-params", children: [
                parameters.map((parameter, index2) => /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-tool-param", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-tool-param__top", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                      "input",
                      {
                        className: "tf-input",
                        value: parameter.label,
                        placeholder: "\u663E\u793A\u540D",
                        "aria-label": "\u53C2\u6570\u663E\u793A\u540D",
                        onChange: (event) => updateParameter(index2, { label: event.target.value })
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                      "input",
                      {
                        className: "tf-input tf-input--mono",
                        value: parameter.key,
                        placeholder: "key",
                        "aria-label": "\u53C2\u6570\u952E",
                        onChange: (event) => updateParameter(index2, { key: event.target.value })
                      }
                    )
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-tool-param__bottom", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                      "select",
                      {
                        className: "tf-select",
                        value: parameter.type,
                        "aria-label": "\u53C2\u6570\u7C7B\u578B",
                        onChange: (event) => updateParameter(index2, { type: event.target.value }),
                        children: PARAM_TYPES.map((option) => /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("option", { value: option.value, children: option.label }, option.value))
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("label", { className: "tf-tool-param__required", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                        "input",
                        {
                          type: "checkbox",
                          checked: parameter.required === true,
                          onChange: (event) => updateParameter(index2, { required: event.target.checked })
                        }
                      ),
                      "\u5FC5\u586B"
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("button", { type: "button", onClick: () => removeParameter(index2), "aria-label": "\u5220\u9664\u53C2\u6570", children: /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(StudioIcon, { name: "close", size: 12 }) })
                  ] })
                ] }, index2)),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "tf-add-row",
                    onClick: addParameter,
                    disabled: parameters.length >= 16,
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(StudioIcon, { name: "plus", size: 13 }),
                      "\u6DFB\u52A0\u53C2\u6570"
                    ]
                  }
                )
              ] })
            ] }),
            errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "tf-inbox__error", role: "alert", children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(StudioIcon, { name: "alert", size: 15 }),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("strong", { children: "\u8FD8\u4E0D\u80FD\u4FDD\u5B58" }),
                /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("span", { children: errors.join("\u3001") })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("footer", { className: "tf-inbox__actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("button", { type: "button", className: "tf-button", onClick: onClose, children: "\u53D6\u6D88" }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("button", { type: "button", className: "tf-button tf-button--primary", onClick: save, children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(StudioIcon, { name: "check", size: 14 }),
            initial === void 0 ? "\u4FDD\u5B58\u5DE5\u5177" : "\u4FDD\u5B58\u4FEE\u6539"
          ] })
        ] })
      ] })
    }
  );
}

// src/client/StudioPage.tsx
var import_jsx_runtime13 = require("react/jsx-runtime");
var RUN_STATUS_LABEL = {
  running: "\u8FD0\u884C\u4E2D",
  "awaiting-human": "\u7B49\u5F85\u4EBA\u5DE5",
  "awaiting-event": "\u7B49\u5F85\u4E8B\u4EF6",
  completed: "\u5DF2\u5B8C\u6210",
  failed: "\u5931\u8D25",
  cancelled: "\u5DF2\u53D6\u6D88"
};
function pickRunForWorkflow(runs, workflowId) {
  return runs.find((run) => run.workflowId === workflowId && !isTerminalRun(run.status)) ?? runs.find((run) => run.workflowId === workflowId);
}
function serializeWorkflow(workflow) {
  return JSON.stringify({
    name: workflow.name,
    description: workflow.description,
    nodes: workflow.nodes,
    edges: workflow.edges,
    tools: workflow.tools,
    config: workflow.config
  });
}
function StudioPage() {
  const { theme, toggle } = useTheme();
  const ui = useUiSettings();
  const [status, setStatus] = (0, import_react17.useState)("loading");
  const [loadError, setLoadError] = (0, import_react17.useState)();
  const [workflows, setWorkflows] = (0, import_react17.useState)([]);
  const [selectedId, setSelectedId] = (0, import_react17.useState)();
  const [workflow, setWorkflow] = (0, import_react17.useState)();
  const workflowRef = (0, import_react17.useRef)(void 0);
  const [dirty, setDirty] = (0, import_react17.useState)(false);
  const dirtyRef = (0, import_react17.useRef)(false);
  const [saving, setSaving] = (0, import_react17.useState)(false);
  const [saveError, setSaveError] = (0, import_react17.useState)();
  const saveChain = (0, import_react17.useRef)(Promise.resolve());
  const [selectedNodeId, setSelectedNodeId] = (0, import_react17.useState)();
  const [flowPanelOpen, setFlowPanelOpen] = (0, import_react17.useState)(false);
  const [layoutNonce, setLayoutNonce] = (0, import_react17.useState)(0);
  const [focusNode, setFocusNode] = (0, import_react17.useState)();
  const [runs, setRuns] = (0, import_react17.useState)([]);
  const [tasks, setTasks] = (0, import_react17.useState)([]);
  const [runId, setRunId] = (0, import_react17.useState)();
  const [run, setRun] = (0, import_react17.useState)();
  const [runOpen, setRunOpen] = (0, import_react17.useState)(false);
  const [inboxOpen, setInboxOpen] = (0, import_react17.useState)(false);
  const [settingsOpen, setSettingsOpen] = (0, import_react17.useState)(false);
  const [toolEditorOpen, setToolEditorOpen] = (0, import_react17.useState)(false);
  const [editingTool, setEditingTool] = (0, import_react17.useState)();
  const [starting, setStarting] = (0, import_react17.useState)(false);
  const [publishing, setPublishing] = (0, import_react17.useState)(false);
  const [railBusy, setRailBusy] = (0, import_react17.useState)(false);
  const [toasts, setToasts] = (0, import_react17.useState)([]);
  const toastSeq = (0, import_react17.useRef)(0);
  const knownTaskIds = (0, import_react17.useRef)(void 0);
  const toast = (0, import_react17.useCallback)((message, level = "info") => {
    const id2 = ++toastSeq.current;
    setToasts((current) => [...current, { id: id2, message, level }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((entry) => entry.id !== id2));
    }, 3800);
  }, []);
  const updateRailWorkflow = (0, import_react17.useCallback)((next) => {
    setWorkflows((current) => current.map((entry) => entry.id === next.id ? next : entry));
  }, []);
  const setWorkflowLocal = (0, import_react17.useCallback)((next, markDirty = true, syncRail = true) => {
    workflowRef.current = next;
    setWorkflow(next);
    if (syncRail) updateRailWorkflow(next);
    if (markDirty && !dirtyRef.current) {
      dirtyRef.current = true;
      setDirty(true);
    }
  }, [updateRailWorkflow]);
  const syncTasks = (0, import_react17.useCallback)((next, notify) => {
    const known = knownTaskIds.current;
    if (notify && known !== void 0) {
      const fresh = next.filter((task) => !known.has(task.id));
      if (fresh.length > 0) {
        const first = fresh[0];
        toast(`\u65B0\u7684${first.mode === "approval" ? "\u5BA1\u6279" : "\u4EBA\u5DE5\u4EFB\u52A1"}\uFF1A${first.nodeTitle}`, "warn");
      }
    }
    knownTaskIds.current = new Set(next.map((task) => task.id));
    setTasks(next);
  }, [toast]);
  const refreshRunsTasks = (0, import_react17.useCallback)(async (notify = false) => {
    try {
      const [nextRuns, nextTasks] = await Promise.all([fetchStudioRuns(), fetchStudioTasks()]);
      setRuns(nextRuns);
      syncTasks(nextTasks, notify);
    } catch {
    }
  }, [syncTasks]);
  const load = (0, import_react17.useCallback)(async () => {
    setStatus("loading");
    setLoadError(void 0);
    try {
      const data = await fetchStudioBootstrap();
      setWorkflows([...data.workflows]);
      setRuns([...data.runs]);
      knownTaskIds.current = new Set(data.tasks.map((task) => task.id));
      setTasks([...data.tasks]);
      const first = data.workflows[0];
      if (first !== void 0) {
        setSelectedId(first.id);
        setWorkflow(first);
        workflowRef.current = first;
        setRunId(pickRunForWorkflow(data.runs, first.id)?.id);
      }
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setLoadError(error instanceof Error ? error.message : "\u52A0\u8F7D\u5931\u8D25");
    }
  }, []);
  (0, import_react17.useEffect)(() => {
    void load();
  }, [load]);
  (0, import_react17.useEffect)(() => {
    if (status !== "ready") return;
    const timer2 = window.setInterval(() => {
      void refreshRunsTasks(true);
    }, 2500);
    return () => window.clearInterval(timer2);
  }, [refreshRunsTasks, status]);
  (0, import_react17.useEffect)(() => {
    if (runId === void 0) {
      setRun(void 0);
      return;
    }
    let cancelled = false;
    let timer2;
    const tick = async () => {
      try {
        const next = await fetchStudioRun(runId);
        if (cancelled) return;
        setRun(next);
        if (isTerminalRun(next.status)) {
          void refreshRunsTasks();
          return;
        }
      } catch {
        if (!cancelled) setRun(void 0);
      }
      if (!cancelled) timer2 = setTimeout(() => void tick(), 1e3);
    };
    void tick();
    return () => {
      cancelled = true;
      if (timer2 !== void 0) clearTimeout(timer2);
    };
  }, [refreshRunsTasks, runId]);
  const saveNow = (0, import_react17.useCallback)(() => {
    const operation = saveChain.current.then(async () => {
      const current = workflowRef.current;
      if (current === void 0 || !dirtyRef.current) return current;
      const snapshot = serializeWorkflow(current);
      setSaving(true);
      setSaveError(void 0);
      try {
        const saved = await saveStudioWorkflow(current.id, {
          revision: current.revision,
          name: current.name,
          description: current.description,
          nodes: current.nodes,
          edges: current.edges,
          tools: current.tools,
          config: current.config
        });
        const latest = workflowRef.current;
        if (latest !== void 0 && serializeWorkflow(latest) === snapshot) {
          workflowRef.current = saved;
          setWorkflow(saved);
          updateRailWorkflow(saved);
          dirtyRef.current = false;
          setDirty(false);
        } else if (latest !== void 0) {
          const merged = {
            ...latest,
            revision: saved.revision,
            version: saved.version,
            status: saved.status,
            publishedVersion: saved.publishedVersion,
            publishedAt: saved.publishedAt,
            updatedAt: saved.updatedAt
          };
          workflowRef.current = merged;
          setWorkflow(merged);
          updateRailWorkflow(merged);
        }
        return saved;
      } catch (error) {
        if (error instanceof StudioApiError && error.status === 409 && error.current !== void 0) {
          setSaveError("\u4FDD\u5B58\u51B2\u7A81\uFF1A\u6D41\u7A0B\u5DF2\u88AB\u5176\u4ED6\u9875\u9762\u4FEE\u6539");
          toast("\u4FDD\u5B58\u51B2\u7A81\uFF0C\u8BF7\u5237\u65B0\u540E\u518D\u7F16\u8F91", "error");
        } else {
          const message = error instanceof Error ? error.message : "\u4FDD\u5B58\u5931\u8D25";
          setSaveError(message);
          toast(message, "error");
        }
        throw error;
      } finally {
        setSaving(false);
      }
    });
    saveChain.current = operation.then(() => void 0, () => void 0);
    return operation;
  }, [toast, updateRailWorkflow]);
  (0, import_react17.useEffect)(() => {
    if (!dirty || workflow === void 0) return;
    const timer2 = window.setTimeout(() => {
      void saveNow().catch(() => void 0);
    }, 900);
    return () => window.clearTimeout(timer2);
  }, [dirty, saveNow, workflow]);
  (0, import_react17.useEffect)(() => {
    if (!dirty) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const ensureSaved = (0, import_react17.useCallback)(async () => {
    for (let attempt = 0; attempt < 3 && dirtyRef.current; attempt += 1) {
      try {
        await saveNow();
      } catch {
        return false;
      }
    }
    return !dirtyRef.current;
  }, [saveNow]);
  const selectWorkflow = (0, import_react17.useCallback)(async (id2) => {
    if (id2 === selectedId) return;
    setRailBusy(true);
    try {
      if (!await ensureSaved()) return;
      const next = workflows.find((entry) => entry.id === id2);
      if (next === void 0) return;
      setSelectedId(id2);
      setWorkflow(next);
      workflowRef.current = next;
      setSelectedNodeId(void 0);
      setFlowPanelOpen(false);
      dirtyRef.current = false;
      setDirty(false);
      setRunOpen(false);
      setRunId(pickRunForWorkflow(runs, id2)?.id);
    } finally {
      setRailBusy(false);
    }
  }, [ensureSaved, runs, selectedId, workflows]);
  const createWorkflow = (0, import_react17.useCallback)(async (name2) => {
    setRailBusy(true);
    try {
      if (!await ensureSaved()) return;
      const created = await createStudioWorkflow(name2);
      setWorkflows((current) => [created, ...current]);
      setSelectedId(created.id);
      setWorkflow(created);
      workflowRef.current = created;
      setSelectedNodeId(void 0);
      setFlowPanelOpen(false);
      dirtyRef.current = false;
      setDirty(false);
      setRunId(void 0);
      setRunOpen(false);
      toast("\u6D41\u7A0B\u5DF2\u521B\u5EFA");
    } catch (error) {
      toast(error instanceof Error ? error.message : "\u521B\u5EFA\u5931\u8D25", "error");
      throw error;
    } finally {
      setRailBusy(false);
    }
  }, [ensureSaved, toast]);
  const removeWorkflow = (0, import_react17.useCallback)(async () => {
    const current = workflowRef.current;
    if (current === void 0) return;
    setRailBusy(true);
    try {
      await deleteStudioWorkflow(current.id);
      const remaining = workflows.filter((entry) => entry.id !== current.id);
      setWorkflows(remaining);
      const next = remaining[0];
      setSelectedId(next?.id);
      setWorkflow(next);
      workflowRef.current = next;
      setSelectedNodeId(void 0);
      setFlowPanelOpen(false);
      dirtyRef.current = false;
      setDirty(false);
      setRunId(next === void 0 ? void 0 : pickRunForWorkflow(runs, next.id)?.id);
      setRunOpen(false);
      toast("\u6D41\u7A0B\u5DF2\u5220\u9664");
    } catch (error) {
      toast(error instanceof Error ? error.message : "\u5220\u9664\u5931\u8D25", "error");
    } finally {
      setRailBusy(false);
    }
  }, [runs, toast, workflows]);
  const updateNode = (0, import_react17.useCallback)((patch) => {
    const current = workflowRef.current;
    if (current === void 0 || selectedNodeId === void 0) return;
    let changed = false;
    const nodes = current.nodes.map((node) => {
      if (node.id !== selectedNodeId) return node;
      changed = true;
      return {
        ...node,
        ...patch.title === void 0 ? {} : { title: patch.title },
        ...patch.description === void 0 ? {} : { description: patch.description },
        ...patch.fields === void 0 ? {} : { fields: patch.fields }
      };
    });
    if (!changed) return;
    let edges = current.edges;
    const nextNode = nodes.find((node) => node.id === selectedNodeId);
    if (nextNode !== void 0 && nodeTypeOf(nextNode)?.id === "control.exclusive") {
      const ports = new Set(parseBranches(nextNode.fields.branches).map((branch) => branchPortId(branch.id)));
      edges = edges.filter((edge) => edge.from !== nextNode.id || !edge.fromPort.startsWith("branch:") || ports.has(edge.fromPort));
    }
    setWorkflowLocal({ ...current, nodes, edges });
  }, [selectedNodeId, setWorkflowLocal]);
  const updateWorkflowMeta = (0, import_react17.useCallback)((patch) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    setWorkflowLocal({ ...current, ...patch });
  }, [setWorkflowLocal]);
  const updateWorkflowConfig = (0, import_react17.useCallback)((config) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    setWorkflowLocal({ ...current, config });
  }, [setWorkflowLocal]);
  const addNode = (0, import_react17.useCallback)((typeId, position) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    let node;
    if (typeId.startsWith("tool.")) {
      const tool = current.tools.find((entry) => `tool.${entry.id}` === typeId);
      if (tool === void 0) {
        toast("\u8FD9\u9879\u5DE5\u5177\u5DF2\u88AB\u5220\u9664\uFF0C\u8BF7\u91CD\u65B0\u521B\u5EFA", "warn");
        return;
      }
      let toolNodeId = `n-${crypto.randomUUID().slice(0, 8)}`;
      while (current.nodes.some((entry) => entry.id === toolNodeId)) {
        toolNodeId = `n-${crypto.randomUUID().slice(0, 8)}`;
      }
      node = createToolNode(tool, toolNodeId, position);
    } else {
      const type = findNodeType(typeId);
      if (type === void 0) return;
      if (type.available === false) {
        toast(`${type.label} \u5C06\u5728\u4E0B\u4E00\u9636\u6BB5\u5F00\u653E`, "warn");
        return;
      }
      if (type.category === "source" && current.nodes.some((entry) => nodeTypeOf(entry)?.category === "source")) {
        toast("\u4E00\u4E2A\u6D41\u7A0B\u53EA\u80FD\u6709\u4E00\u4E2A\u4FE1\u6E90\u8282\u70B9", "warn");
        return;
      }
      let id2 = `n-${crypto.randomUUID().slice(0, 8)}`;
      while (current.nodes.some((entry) => entry.id === id2)) {
        id2 = `n-${crypto.randomUUID().slice(0, 8)}`;
      }
      node = createNode(typeId, id2, position);
    }
    setWorkflowLocal({ ...current, nodes: [...current.nodes, node] });
    setSelectedNodeId(node.id);
    setFocusNode({ id: node.id, nonce: Date.now() });
  }, [setWorkflowLocal, toast]);
  const addNodeAtCenter = (0, import_react17.useCallback)((typeId) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    const rightmost = current.nodes.reduce((selected2, node) => selected2 === void 0 || node.position.x > selected2.position.x ? node : selected2, void 0);
    addNode(typeId, rightmost === void 0 ? { x: 100, y: 200 } : { x: rightmost.position.x + 280, y: rightmost.position.y });
  }, [addNode]);
  const moveNode = (0, import_react17.useCallback)((id2, position) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    const nodes = current.nodes.map((node) => node.id === id2 ? { ...node, position } : node);
    setWorkflowLocal({ ...current, nodes }, false, false);
  }, [setWorkflowLocal]);
  const commitMove = (0, import_react17.useCallback)(() => {
    const current = workflowRef.current;
    if (current === void 0) return;
    updateRailWorkflow(current);
    if (!dirtyRef.current) {
      dirtyRef.current = true;
      setDirty(true);
    }
  }, [updateRailWorkflow]);
  const autoLayout = (0, import_react17.useCallback)(() => {
    const current = workflowRef.current;
    if (current === void 0) return;
    setWorkflowLocal({
      ...current,
      nodes: layoutNodesStructured(current.nodes, current.edges)
    });
    setLayoutNonce((value2) => value2 + 1);
    toast("\u5DF2\u6309\u6D41\u7A0B\u7ED3\u6784\u91CD\u65B0\u6392\u5E03");
  }, [setWorkflowLocal, toast]);
  const saveCustomTool = (0, import_react17.useCallback)((tool) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    const tools = [...current.tools.filter((entry) => entry.id !== tool.id), tool];
    const nodes = current.nodes.map((node) => node.tool?.id === tool.id ? {
      ...node,
      typeId: `tool.${tool.id}`,
      tool,
      title: node.title === node.tool.name ? tool.name : node.title
    } : node);
    setWorkflowLocal({ ...current, tools, nodes });
    setToolEditorOpen(false);
    setEditingTool(void 0);
    toast(`\u5DE5\u5177\u300C${tool.name}\u300D\u5DF2\u4FDD\u5B58\uFF0C\u53EF\u4ECE\u52A8\u4F5C\u533A\u62D6\u5165\u753B\u5E03`);
  }, [setWorkflowLocal, toast]);
  const deleteNode = (0, import_react17.useCallback)((id2) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    setWorkflowLocal({
      ...current,
      nodes: current.nodes.filter((node) => node.id !== id2),
      edges: current.edges.filter((edge) => edge.from !== id2 && edge.to !== id2)
    });
    setSelectedNodeId(void 0);
    toast("\u8282\u70B9\u5DF2\u5220\u9664");
  }, [setWorkflowLocal, toast]);
  const deleteEdge = (0, import_react17.useCallback)((id2) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    setWorkflowLocal({ ...current, edges: current.edges.filter((edge) => edge.id !== id2) });
  }, [setWorkflowLocal]);
  const connect = (0, import_react17.useCallback)((connection) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    if (connection.source === null || connection.target === null) return;
    let id2 = `e-${crypto.randomUUID().slice(0, 8)}`;
    while (current.edges.some((edge2) => edge2.id === id2)) id2 = `e-${crypto.randomUUID().slice(0, 8)}`;
    const edge = {
      id: id2,
      from: connection.source,
      to: connection.target,
      fromPort: connection.sourceHandle ?? "out"
    };
    setWorkflowLocal({ ...current, edges: [...current.edges, edge] });
  }, [setWorkflowLocal]);
  const renameNode = (0, import_react17.useCallback)((id2, title) => {
    const current = workflowRef.current;
    if (current === void 0) return;
    setWorkflowLocal({
      ...current,
      nodes: current.nodes.map((node) => node.id === id2 ? { ...node, title } : node)
    });
  }, [setWorkflowLocal]);
  const runWorkflow = (0, import_react17.useCallback)(async () => {
    if (starting) return;
    const current = workflowRef.current;
    if (current === void 0) return;
    setStarting(true);
    try {
      if (!await ensureSaved()) return;
      const next = await startStudioRun(current.id);
      setRunId(next.id);
      setRun(next);
      setRunOpen(true);
      await refreshRunsTasks();
      toast("\u6D41\u7A0B\u5DF2\u542F\u52A8");
    } catch (error) {
      toast(error instanceof Error ? error.message : "\u542F\u52A8\u5931\u8D25", "error");
    } finally {
      setStarting(false);
    }
  }, [ensureSaved, refreshRunsTasks, starting, toast]);
  const cancelRun = (0, import_react17.useCallback)(async () => {
    const active = runs.find((entry) => entry.workflowId === selectedId && !isTerminalRun(entry.status));
    if (active === void 0) return;
    try {
      const next = await cancelStudioRun(active.id);
      setRun(next);
      await refreshRunsTasks();
      toast("\u8FD0\u884C\u5DF2\u53D6\u6D88", "warn");
    } catch (error) {
      toast(error instanceof Error ? error.message : "\u53D6\u6D88\u5931\u8D25", "error");
    }
  }, [refreshRunsTasks, runs, selectedId, toast]);
  const publish = (0, import_react17.useCallback)(async () => {
    if (publishing) return;
    const current = workflowRef.current;
    if (current === void 0) return;
    setPublishing(true);
    try {
      if (!await ensureSaved()) return;
      const latest = workflowRef.current;
      if (latest === void 0) return;
      const published = await publishStudioWorkflow(latest.id, latest.revision);
      workflowRef.current = published;
      setWorkflow(published);
      updateRailWorkflow(published);
      dirtyRef.current = false;
      setDirty(false);
      toast(`\u5DF2\u53D1\u5E03 v${published.publishedVersion ?? published.version}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "\u53D1\u5E03\u5931\u8D25";
      const details = error instanceof StudioApiError ? error.details : void 0;
      toast(details !== void 0 && details.length > 0 ? `${message}\uFF1A${details[0]}` : message, "error");
    } finally {
      setPublishing(false);
    }
  }, [ensureSaved, publishing, toast, updateRailWorkflow]);
  const decideTask = (0, import_react17.useCallback)(async (task, decision, values, note) => {
    await decideStudioTask(task.runId, task.id, decision, values, note);
    toast("\u4EFB\u52A1\u5DF2\u63D0\u4EA4");
    await refreshRunsTasks();
    if (task.runId === runId) {
      try {
        setRun(await fetchStudioRun(task.runId));
      } catch {
      }
    }
  }, [refreshRunsTasks, runId, toast]);
  const receiveWait = (0, import_react17.useCallback)(async (nodeId, payload) => {
    if (runId === void 0) return;
    await receiveStudioWait(runId, nodeId, payload);
    setRun(await fetchStudioRun(runId));
    await refreshRunsTasks();
    toast("\u4E8B\u4EF6\u5DF2\u9001\u8FBE");
  }, [refreshRunsTasks, runId, toast]);
  const selectNode = (0, import_react17.useCallback)((id2) => {
    setSelectedNodeId(id2);
    setFlowPanelOpen(false);
  }, []);
  const inspectorOpen = selectedNodeId !== void 0 || flowPanelOpen;
  const selectedNode = workflow?.nodes.find((node) => node.id === selectedNodeId);
  const validation = (0, import_react17.useMemo)(() => workflow === void 0 ? { ok: false, errors: ["\u6CA1\u6709\u9009\u4E2D\u6D41\u7A0B"] } : validateRunnableGraph(workflow.nodes, workflow.edges), [workflow]);
  const workflowRuns = (0, import_react17.useMemo)(
    () => runs.filter((entry) => entry.workflowId === selectedId),
    [runs, selectedId]
  );
  const activeRun = workflowRuns.find((entry) => !isTerminalRun(entry.status));
  const latestRun = workflowRuns[0];
  const headerRun = activeRun ?? latestRun;
  const currentRun = run !== void 0 && run.workflowId === selectedId ? run : void 0;
  (0, import_react17.useEffect)(() => {
    if (workflow === void 0 || selectedNodeId === void 0) return;
    if (!workflow.nodes.some((node) => node.id === selectedNodeId)) setSelectedNodeId(void 0);
  }, [selectedNodeId, workflow]);
  if (status === "loading") {
    return /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: `tf-page tf-studio${theme === "dark" ? " tf-page--dark" : ""}`, style: { "--tf-font-scale": ui.settings.fontScale }, children: /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-boot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "tf-studio-boot__mark", children: "TF" }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("strong", { children: "\u6B63\u5728\u6253\u5F00\u6D41\u7A0B\u5DE5\u4F5C\u53F0" }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { children: "\u8BFB\u53D6\u672C\u5730\u6D41\u7A0B\u4E0E\u8FD0\u884C\u72B6\u6001\u2026" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "tf-studio-boot__bar" })
    ] }) });
  }
  if (status === "error") {
    return /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: `tf-page tf-studio${theme === "dark" ? " tf-page--dark" : ""}`, style: { "--tf-font-scale": ui.settings.fontScale }, children: /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-boot is-error", children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "alert", size: 22 }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("strong", { children: "\u65E0\u6CD5\u6253\u5F00\u5DE5\u4F5C\u53F0" }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { children: loadError ?? "\u672A\u77E5\u9519\u8BEF" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("button", { type: "button", className: "tf-button", onClick: () => void load(), children: "\u91CD\u8BD5" })
    ] }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
    "div",
    {
      className: `tf-page tf-studio${theme === "dark" ? " tf-page--dark" : ""}${inspectorOpen ? " has-inspector" : ""}`,
      style: { "--tf-font-scale": ui.settings.fontScale },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("header", { className: "tf-studio-top", children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-brand", children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "tf-studio-brand__mark", children: "TF" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { className: "tf-studio-brand__text", children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("strong", { children: "\u6D41\u7A0B\u5DE5\u4F5C\u53F0" }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("em", { children: "Flow Studio" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-top__flow", children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-top__name", children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("h1", { children: workflow?.name ?? "\u672A\u9009\u62E9\u6D41\u7A0B" }),
              workflow !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: `tf-badge tf-badge--${workflow.status}`, children: workflow.status === "published" ? `\u5DF2\u53D1\u5E03 v${workflow.publishedVersion ?? workflow.version}` : "\u8349\u7A3F" }),
              headerRun !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { className: `tf-run-chip is-${headerRun.status}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("i", {}),
                RUN_STATUS_LABEL[headerRun.status] ?? headerRun.status
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-top__sub", children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: `tf-save-state${dirty ? " is-dirty" : saving ? " is-saving" : ""}${saveError !== void 0 ? " is-error" : ""}`, children: saveError ?? (saving ? "\u4FDD\u5B58\u4E2D\u2026" : dirty ? "\u6709\u672A\u4FDD\u5B58\u4FEE\u6539" : "\u5DF2\u81EA\u52A8\u4FDD\u5B58") }),
              workflow !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("span", { className: "tf-num", children: [
                workflow.nodes.length,
                " \u8282\u70B9 \xB7 ",
                workflow.edges.length,
                " \u8FDE\u7EBF"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-top__actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
              "button",
              {
                type: "button",
                className: `tf-top-action tf-top-action--inbox${tasks.length > 0 ? " has-tasks" : ""}`,
                onClick: () => setInboxOpen(true),
                title: "\u4EBA\u5DE5\u6536\u4EF6\u7BB1",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "inbox", size: 16 }),
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "tf-top-action__label", children: "\u6536\u4EF6\u7BB1" }),
                  tasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("b", { className: "tf-top-action__badge tf-num", children: tasks.length })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
              "button",
              {
                type: "button",
                className: "tf-top-action",
                onClick: () => void saveNow().then(() => toast("\u5DF2\u4FDD\u5B58")).catch(() => void 0),
                disabled: !dirty || saving,
                title: "\u4FDD\u5B58",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "save", size: 16 }),
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "tf-top-action__label", children: saving ? "\u4FDD\u5B58\u4E2D" : "\u4FDD\u5B58" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
              "button",
              {
                type: "button",
                className: "tf-top-action",
                onClick: () => void publish(),
                disabled: workflow === void 0 || publishing || !validation.ok,
                title: validation.ok ? "\u53D1\u5E03\u6D41\u7A0B" : "\u5148\u4FEE\u6B63\u7ED3\u6784\u95EE\u9898",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "publish", size: 16 }),
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "tf-top-action__label", children: publishing ? "\u53D1\u5E03\u4E2D" : "\u53D1\u5E03" })
                ]
              }
            ),
            activeRun !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("button", { type: "button", className: "tf-top-action tf-top-action--danger", onClick: () => void cancelRun(), children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "cancel", size: 16 }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "tf-top-action__label", children: "\u53D6\u6D88\u8FD0\u884C" })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
              "button",
              {
                type: "button",
                className: "tf-top-action tf-top-action--primary",
                onClick: () => void runWorkflow(),
                disabled: workflow === void 0 || starting || !validation.ok,
                title: validation.ok ? "\u8FD0\u884C\u5F53\u524D\u8349\u7A3F" : "\u5148\u4FEE\u6B63\u7ED3\u6784\u95EE\u9898",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "play", size: 16 }),
                  /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "tf-top-action__label", children: starting ? "\u542F\u52A8\u4E2D" : "\u8FD0\u884C" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("button", { type: "button", className: "tf-icon-button tf-top-icon", onClick: () => setSettingsOpen(true), "aria-label": "\u8BBE\u7F6E", title: "\u8BBE\u7F6E", children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "more", size: 17 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("button", { type: "button", className: "tf-icon-button tf-top-icon", onClick: toggle, "aria-label": "\u5207\u6362\u4E3B\u9898", title: theme === "dark" ? "\u5207\u5230\u6D45\u8272" : "\u5207\u5230\u6DF1\u8272", children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: theme === "dark" ? "sun" : "moon", size: 17 }) })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("aside", { className: "tf-studio-left", children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
              StudioRail,
              {
                workflows,
                selectedId,
                runs,
                busy: railBusy,
                onSelect: (id2) => void selectWorkflow(id2),
                onCreate: createWorkflow
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
              NodePalette,
              {
                tools: workflow?.tools ?? [],
                onAdd: addNodeAtCenter,
                onNewTool: () => {
                  setEditingTool(void 0);
                  setToolEditorOpen(true);
                }
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("main", { className: "tf-studio-main", children: workflow === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-none", children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "branch", size: 28 }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("h2", { children: "\u8FD8\u6CA1\u6709\u6D41\u7A0B" }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { children: "\u5728\u5DE6\u4FA7\u521B\u5EFA\u4E00\u4E2A\u6D41\u7A0B\uFF0C\u6216\u4ECE\u8282\u70B9\u5E93\u62D6\u5165\u7B2C\u4E00\u4E2A\u4FE1\u6E90\u8282\u70B9\u3002" })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(import_jsx_runtime13.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-canvasbar", children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                "button",
                {
                  type: "button",
                  className: `tf-structure-chip${validation.ok ? " is-ok" : " is-warn"}`,
                  onClick: () => {
                    setSelectedNodeId(void 0);
                    setFlowPanelOpen(true);
                  },
                  title: validation.errors.join("\n"),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: validation.ok ? "check" : "alert", size: 13 }),
                    validation.ok ? "\u7ED3\u6784\u68C0\u67E5\u901A\u8FC7" : `${validation.errors.length} \u9879\u5F85\u4FEE\u6B63`
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "tf-studio-canvasbar__hint", children: selectedNode === void 0 ? "\u53CC\u51FB\u7A7A\u767D\u5904\u5FEB\u901F\u6DFB\u52A0 \xB7 \u62D6\u62FD\u8282\u70B9\u79FB\u52A8" : "\u53CC\u51FB\u5361\u7247\u6807\u9898\u53EF\u6539\u540D" }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-canvasbar__actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "tf-studio-canvasbar__run",
                    onClick: () => {
                      setSelectedNodeId(void 0);
                      setFlowPanelOpen(true);
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "file", size: 13 }),
                      "\u6D41\u7A0B\u8BBE\u7F6E"
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "tf-studio-canvasbar__run",
                    onClick: () => setRunOpen((current) => !current),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: "inbox", size: 13 }),
                      runOpen ? "\u6536\u8D77\u8FD0\u884C\u9762\u677F" : "\u8FD0\u884C\u9762\u677F"
                    ]
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "tf-studio-stage", children: [
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(ReactFlowProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                StudioCanvas,
                {
                  workflow,
                  nodes: workflow.nodes,
                  edges: workflow.edges,
                  tools: workflow.tools,
                  selectedNodeId,
                  focusNode,
                  layoutNonce,
                  run: currentRun,
                  onSelectNode: selectNode,
                  onAddNode: addNode,
                  onMoveNode: moveNode,
                  onCommitMove: commitMove,
                  onDeleteNode: deleteNode,
                  onDeleteEdge: deleteEdge,
                  onConnect: connect,
                  onRenameNode: renameNode,
                  onAutoLayout: autoLayout,
                  onToast: (message) => toast(message, "warn"),
                  onOpenRun: () => setRunOpen(true)
                }
              ) }),
              /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
                RunDrawer,
                {
                  run: currentRun,
                  open: runOpen,
                  onClose: () => setRunOpen(false),
                  onOpenInbox: () => setInboxOpen(true),
                  onSelectNode: (id2) => selectNode(id2),
                  onReceiveWait: receiveWait
                }
              )
            ] })
          ] }) }),
          workflow !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
            StudioInspector,
            {
              workflow,
              node: selectedNode,
              validation,
              run: currentRun,
              activeRun,
              saving,
              onUpdateNode: updateNode,
              onDeleteNode: () => {
                if (selectedNodeId !== void 0) deleteNode(selectedNodeId);
              },
              onUpdateWorkflow: updateWorkflowMeta,
              onUpdateConfig: updateWorkflowConfig,
              onDeleteWorkflow: () => void removeWorkflow(),
              onEditTool: (tool) => {
                setEditingTool(tool);
                setToolEditorOpen(true);
              },
              onOpenRun: () => setRunOpen(true),
              onOpenInbox: () => setInboxOpen(true),
              onClose: () => {
                setSelectedNodeId(void 0);
                setFlowPanelOpen(false);
              },
              running: starting,
              onRun: () => void runWorkflow(),
              onCancelRun: () => void cancelRun()
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          TaskInbox,
          {
            tasks,
            open: inboxOpen,
            onClose: () => setInboxOpen(false),
            onDecide: decideTask
          }
        ),
        settingsOpen && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          SettingsDialog,
          {
            fontScale: ui.settings.fontScale,
            onChange: (value2) => ui.setFontScale(value2),
            onClose: () => setSettingsOpen(false)
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          ToolEditorDialog,
          {
            open: toolEditorOpen,
            initial: editingTool,
            tools: workflow?.tools ?? [],
            onClose: () => {
              setToolEditorOpen(false);
              setEditingTool(void 0);
            },
            onSave: saveCustomTool
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("div", { className: "tf-toast-stack", "aria-live": "polite", children: toasts.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: `tf-toast is-${entry.level}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(StudioIcon, { name: entry.level === "error" ? "alert" : entry.level === "warn" ? "bolt" : "check", size: 14 }),
          /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { children: entry.message })
        ] }, entry.id)) })
      ]
    }
  );
}

// src/client/navigation.ts
var navigation;
function bindPluginNavigation(next) {
  navigation = next;
}

// src/client/index.tsx
var import_jsx_runtime14 = require("react/jsx-runtime");
var name = "dsh-trade-flow-client";
var inject = ["slots"];
function WorkbenchIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
    "svg",
    {
      width: "18",
      height: "18",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.6",
      "aria-hidden": "true",
      children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("path", { d: "M4 5h16M4 12h10M4 19h7" })
    }
  );
}
function apply(ctx) {
  if (ctx.inject !== void 0) {
    ctx.inject(["pluginNavigation"], (scope) => {
      bindPluginNavigation(scope.get("pluginNavigation"));
    });
  } else {
    bindPluginNavigation(ctx.get?.("pluginNavigation"));
  }
  ctx.slots.inject("main", () => ctx.slots.register(
    { name: "main", key: "trade-flow" },
    StudioPage
  ));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register(
    {
      name: "sidebar.panellist",
      id: "trade-flow",
      order: 80,
      label: () => "\u6D41\u7A0B\u5DE5\u4F5C\u53F0"
    },
    WorkbenchIcon
  ));
}
/*! Bundled license information:

use-sync-external-store/cjs/use-sync-external-store-shim.development.js:
  (**
   * @license React
   * use-sync-external-store-shim.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

use-sync-external-store/cjs/use-sync-external-store-shim/with-selector.development.js:
  (**
   * @license React
   * use-sync-external-store-shim/with-selector.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/

return module.exports},meta:()=>({stylesheets:{"src/client/page.css":{text:()=>"/* node_modules/.pnpm/@xyflow+react@12.12.1_@type_f54d90f083e8447cdba196744058da7a/node_modules/@xyflow/react/dist/style.css */\n.react-flow {\n  direction: ltr;\n  --xy-edge-stroke-default: #b1b1b7;\n  --xy-edge-stroke-width-default: 1;\n  --xy-edge-stroke-selected-default: #555;\n  --xy-connectionline-stroke-default: #b1b1b7;\n  --xy-connectionline-stroke-width-default: 1;\n  --xy-attribution-background-color-default: rgba(255, 255, 255, 0.5);\n  --xy-minimap-background-color-default: #fff;\n  --xy-minimap-mask-background-color-default: rgba(240, 240, 240, 0.6);\n  --xy-minimap-mask-stroke-color-default: transparent;\n  --xy-minimap-mask-stroke-width-default: 1;\n  --xy-minimap-node-background-color-default: #e2e2e2;\n  --xy-minimap-node-stroke-color-default: transparent;\n  --xy-minimap-node-stroke-width-default: 2;\n  --xy-background-color-default: transparent;\n  --xy-background-pattern-dots-color-default: #91919a;\n  --xy-background-pattern-lines-color-default: #eee;\n  --xy-background-pattern-cross-color-default: #e2e2e2;\n  background-color: var(--xy-background-color, var(--xy-background-color-default));\n  --xy-node-color-default: inherit;\n  --xy-node-border-default: 1px solid #1a192b;\n  --xy-node-background-color-default: #fff;\n  --xy-node-group-background-color-default: rgba(240, 240, 240, 0.25);\n  --xy-node-boxshadow-hover-default: 0 1px 4px 1px rgba(0, 0, 0, 0.08);\n  --xy-node-boxshadow-selected-default: 0 0 0 0.5px #1a192b;\n  --xy-node-border-radius-default: 3px;\n  --xy-handle-background-color-default: #1a192b;\n  --xy-handle-border-color-default: #fff;\n  --xy-selection-background-color-default: rgba(0, 89, 220, 0.08);\n  --xy-selection-border-default: 1px dotted rgba(0, 89, 220, 0.8);\n  --xy-controls-button-background-color-default: #fefefe;\n  --xy-controls-button-background-color-hover-default: #f4f4f4;\n  --xy-controls-button-color-default: inherit;\n  --xy-controls-button-color-hover-default: inherit;\n  --xy-controls-button-border-color-default: #eee;\n  --xy-controls-box-shadow-default: 0 0 2px 1px rgba(0, 0, 0, 0.08);\n  --xy-edge-label-background-color-default: #ffffff;\n  --xy-edge-label-color-default: inherit;\n  --xy-resize-background-color-default: #3367d9;\n}\n.react-flow.dark {\n  --xy-edge-stroke-default: #3e3e3e;\n  --xy-edge-stroke-width-default: 1;\n  --xy-edge-stroke-selected-default: #727272;\n  --xy-connectionline-stroke-default: #b1b1b7;\n  --xy-connectionline-stroke-width-default: 1;\n  --xy-attribution-background-color-default: rgba(150, 150, 150, 0.25);\n  --xy-minimap-background-color-default: #141414;\n  --xy-minimap-mask-background-color-default: rgba(60, 60, 60, 0.6);\n  --xy-minimap-mask-stroke-color-default: transparent;\n  --xy-minimap-mask-stroke-width-default: 1;\n  --xy-minimap-node-background-color-default: #2b2b2b;\n  --xy-minimap-node-stroke-color-default: transparent;\n  --xy-minimap-node-stroke-width-default: 2;\n  --xy-background-color-default: #141414;\n  --xy-background-pattern-dots-color-default: #555;\n  --xy-background-pattern-lines-color-default: #333;\n  --xy-background-pattern-cross-color-default: #333;\n  --xy-node-color-default: #f8f8f8;\n  --xy-node-border-default: 1px solid #3c3c3c;\n  --xy-node-background-color-default: #1e1e1e;\n  --xy-node-group-background-color-default: rgba(240, 240, 240, 0.25);\n  --xy-node-boxshadow-hover-default: 0 1px 4px 1px rgba(255, 255, 255, 0.08);\n  --xy-node-boxshadow-selected-default: 0 0 0 0.5px #999;\n  --xy-handle-background-color-default: #bebebe;\n  --xy-handle-border-color-default: #1e1e1e;\n  --xy-selection-background-color-default: rgba(200, 200, 220, 0.08);\n  --xy-selection-border-default: 1px dotted rgba(200, 200, 220, 0.8);\n  --xy-controls-button-background-color-default: #2b2b2b;\n  --xy-controls-button-background-color-hover-default: #3e3e3e;\n  --xy-controls-button-color-default: #f8f8f8;\n  --xy-controls-button-color-hover-default: #fff;\n  --xy-controls-button-border-color-default: #5b5b5b;\n  --xy-controls-box-shadow-default: 0 0 2px 1px rgba(0, 0, 0, 0.08);\n  --xy-edge-label-background-color-default: #141414;\n  --xy-edge-label-color-default: #f8f8f8;\n}\n.react-flow__background {\n  background-color: var(--xy-background-color-props, var(--xy-background-color, var(--xy-background-color-default)));\n  pointer-events: none;\n  z-index: -1;\n}\n.react-flow__container {\n  position: absolute;\n  width: 100%;\n  height: 100%;\n  top: 0;\n  left: 0;\n}\n.react-flow__pane {\n  z-index: 1;\n  touch-action: none;\n}\n.react-flow__pane.draggable {\n  cursor: grab;\n}\n.react-flow__pane.dragging {\n  cursor: grabbing;\n}\n.react-flow__pane.selection {\n  cursor: pointer;\n}\n.react-flow__viewport {\n  transform-origin: 0 0;\n  z-index: 2;\n  pointer-events: none;\n}\n.react-flow__renderer {\n  z-index: 4;\n}\n.react-flow__selection {\n  z-index: 6;\n}\n.react-flow__nodesselection-rect:focus,\n.react-flow__nodesselection-rect:focus-visible {\n  outline: none;\n}\n.react-flow__edge-path {\n  stroke: var(--xy-edge-stroke, var(--xy-edge-stroke-default));\n  stroke-width: var(--xy-edge-stroke-width, var(--xy-edge-stroke-width-default));\n  fill: none;\n}\n.react-flow__connection-path {\n  stroke: var(--xy-connectionline-stroke, var(--xy-connectionline-stroke-default));\n  stroke-width: var(--xy-connectionline-stroke-width, var(--xy-connectionline-stroke-width-default));\n  fill: none;\n}\n.react-flow .react-flow__edges {\n  position: absolute;\n}\n.react-flow .react-flow__edges svg {\n  overflow: visible;\n  position: absolute;\n  pointer-events: none;\n}\n.react-flow__edge {\n  pointer-events: visibleStroke;\n}\n.react-flow__edge.selectable {\n  cursor: pointer;\n}\n.react-flow__edge.animated path {\n  stroke-dasharray: 5;\n  animation: dashdraw 0.5s linear infinite;\n}\n.react-flow__edge.animated path.react-flow__edge-interaction {\n  stroke-dasharray: none;\n  animation: none;\n}\n.react-flow__edge.inactive {\n  pointer-events: none;\n}\n.react-flow__edge.selected,\n.react-flow__edge:focus,\n.react-flow__edge:focus-visible {\n  outline: none;\n}\n.react-flow__edge.selected .react-flow__edge-path,\n.react-flow__edge.selectable:focus .react-flow__edge-path,\n.react-flow__edge.selectable:focus-visible .react-flow__edge-path {\n  stroke: var(--xy-edge-stroke-selected, var(--xy-edge-stroke-selected-default));\n}\n.react-flow__edge-textwrapper {\n  pointer-events: all;\n}\n.react-flow__edge .react-flow__edge-text {\n  pointer-events: none;\n  -webkit-user-select: none;\n  -moz-user-select: none;\n  user-select: none;\n}\n.react-flow__arrowhead polyline {\n  stroke: var(--xy-edge-stroke, var(--xy-edge-stroke-default));\n}\n.react-flow__arrowhead polyline.arrowclosed {\n  fill: var(--xy-edge-stroke, var(--xy-edge-stroke-default));\n}\n.react-flow__connection {\n  pointer-events: none;\n}\n.react-flow__connection .animated {\n  stroke-dasharray: 5;\n  animation: dashdraw 0.5s linear infinite;\n}\nsvg.react-flow__connectionline {\n  z-index: 1001;\n  overflow: visible;\n  position: absolute;\n}\n.react-flow__nodes {\n  pointer-events: none;\n  transform-origin: 0 0;\n}\n.react-flow__node {\n  position: absolute;\n  -webkit-user-select: none;\n  -moz-user-select: none;\n  user-select: none;\n  pointer-events: all;\n  transform-origin: 0 0;\n  box-sizing: border-box;\n  cursor: default;\n}\n.react-flow__node.selectable {\n  cursor: pointer;\n}\n.react-flow__node.draggable {\n  cursor: grab;\n  pointer-events: all;\n}\n.react-flow__node.draggable.dragging {\n  cursor: grabbing;\n}\n.react-flow__nodesselection {\n  z-index: 3;\n  transform-origin: left top;\n  pointer-events: none;\n}\n.react-flow__nodesselection-rect {\n  position: absolute;\n  pointer-events: all;\n  cursor: grab;\n}\n.react-flow__handle {\n  position: absolute;\n  pointer-events: none;\n  min-width: 5px;\n  min-height: 5px;\n  width: 6px;\n  height: 6px;\n  background-color: var(--xy-handle-background-color, var(--xy-handle-background-color-default));\n  border: 1px solid var(--xy-handle-border-color, var(--xy-handle-border-color-default));\n  border-radius: 100%;\n}\n.react-flow__handle.connectingfrom {\n  pointer-events: all;\n}\n.react-flow__handle.connectionindicator {\n  pointer-events: all;\n  cursor: crosshair;\n}\n.react-flow__handle-bottom {\n  top: auto;\n  left: 50%;\n  bottom: 0;\n  transform: translate(-50%, 50%);\n}\n.react-flow__handle-top {\n  top: 0;\n  left: 50%;\n  transform: translate(-50%, -50%);\n}\n.react-flow__handle-left {\n  top: 50%;\n  left: 0;\n  transform: translate(-50%, -50%);\n}\n.react-flow__handle-right {\n  top: 50%;\n  right: 0;\n  transform: translate(50%, -50%);\n}\n.react-flow__edgeupdater {\n  cursor: move;\n  pointer-events: all;\n}\n.react-flow__pane.selection .react-flow__panel {\n  pointer-events: none;\n}\n.react-flow__panel {\n  position: absolute;\n  z-index: 5;\n  margin: 15px;\n}\n.react-flow__panel.top {\n  top: 0;\n}\n.react-flow__panel.bottom {\n  bottom: 0;\n}\n.react-flow__panel.top.center,\n.react-flow__panel.bottom.center {\n  left: 50%;\n  transform: translateX(-15px) translateX(-50%);\n}\n.react-flow__panel.left {\n  left: 0;\n}\n.react-flow__panel.right {\n  right: 0;\n}\n.react-flow__panel.left.center,\n.react-flow__panel.right.center {\n  top: 50%;\n  transform: translateY(-15px) translateY(-50%);\n}\n.react-flow__attribution {\n  font-size: 10px;\n  background: var(--xy-attribution-background-color, var(--xy-attribution-background-color-default));\n  padding: 2px 3px;\n  margin: 0;\n}\n.react-flow__attribution a {\n  text-decoration: none;\n  color: #999;\n}\n@keyframes dashdraw {\n  from {\n    stroke-dashoffset: 10;\n  }\n}\n.react-flow__edgelabel-renderer {\n  position: absolute;\n  width: 100%;\n  height: 100%;\n  pointer-events: none;\n  -webkit-user-select: none;\n  -moz-user-select: none;\n  user-select: none;\n  left: 0;\n  top: 0;\n}\n.react-flow__viewport-portal {\n  position: absolute;\n  width: 100%;\n  height: 100%;\n  left: 0;\n  top: 0;\n  -webkit-user-select: none;\n  -moz-user-select: none;\n  user-select: none;\n}\n.react-flow__minimap {\n  background: var( --xy-minimap-background-color-props, var(--xy-minimap-background-color, var(--xy-minimap-background-color-default)) );\n}\n.react-flow__minimap-svg {\n  display: block;\n}\n.react-flow__minimap-mask {\n  fill: var( --xy-minimap-mask-background-color-props, var(--xy-minimap-mask-background-color, var(--xy-minimap-mask-background-color-default)) );\n  stroke: var( --xy-minimap-mask-stroke-color-props, var(--xy-minimap-mask-stroke-color, var(--xy-minimap-mask-stroke-color-default)) );\n  stroke-width: var( --xy-minimap-mask-stroke-width-props, var(--xy-minimap-mask-stroke-width, var(--xy-minimap-mask-stroke-width-default)) );\n}\n.react-flow__minimap-node {\n  fill: var( --xy-minimap-node-background-color-props, var(--xy-minimap-node-background-color, var(--xy-minimap-node-background-color-default)) );\n  stroke: var( --xy-minimap-node-stroke-color-props, var(--xy-minimap-node-stroke-color, var(--xy-minimap-node-stroke-color-default)) );\n  stroke-width: var( --xy-minimap-node-stroke-width-props, var(--xy-minimap-node-stroke-width, var(--xy-minimap-node-stroke-width-default)) );\n}\n.react-flow__background-pattern.dots {\n  fill: var( --xy-background-pattern-color-props, var(--xy-background-pattern-color, var(--xy-background-pattern-dots-color-default)) );\n}\n.react-flow__background-pattern.lines {\n  stroke: var( --xy-background-pattern-color-props, var(--xy-background-pattern-color, var(--xy-background-pattern-lines-color-default)) );\n}\n.react-flow__background-pattern.cross {\n  stroke: var( --xy-background-pattern-color-props, var(--xy-background-pattern-color, var(--xy-background-pattern-cross-color-default)) );\n}\n.react-flow__controls {\n  display: flex;\n  flex-direction: column;\n  box-shadow: var(--xy-controls-box-shadow, var(--xy-controls-box-shadow-default));\n}\n.react-flow__controls.horizontal {\n  flex-direction: row;\n}\n.react-flow__controls-button {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  height: 26px;\n  width: 26px;\n  padding: 4px;\n  border: none;\n  background: var(--xy-controls-button-background-color, var(--xy-controls-button-background-color-default));\n  border-bottom: 1px solid var( --xy-controls-button-border-color-props, var(--xy-controls-button-border-color, var(--xy-controls-button-border-color-default)) );\n  color: var( --xy-controls-button-color-props, var(--xy-controls-button-color, var(--xy-controls-button-color-default)) );\n  cursor: pointer;\n  -webkit-user-select: none;\n  -moz-user-select: none;\n  user-select: none;\n}\n.react-flow__controls-button svg {\n  width: 100%;\n  max-width: 12px;\n  max-height: 12px;\n  fill: currentColor;\n}\n.react-flow__edge.updating .react-flow__edge-path {\n  stroke: #777;\n}\n.react-flow__edge-text {\n  font-size: 10px;\n}\n.react-flow__node.selectable:focus,\n.react-flow__node.selectable:focus-visible {\n  outline: none;\n}\n.react-flow__node-input,\n.react-flow__node-default,\n.react-flow__node-output,\n.react-flow__node-group {\n  padding: 10px;\n  border-radius: var(--xy-node-border-radius, var(--xy-node-border-radius-default));\n  width: 150px;\n  font-size: 12px;\n  color: var(--xy-node-color, var(--xy-node-color-default));\n  text-align: center;\n  border: var(--xy-node-border, var(--xy-node-border-default));\n  background-color: var(--xy-node-background-color, var(--xy-node-background-color-default));\n}\n.react-flow__node-input.selectable:hover,\n.react-flow__node-default.selectable:hover,\n.react-flow__node-output.selectable:hover,\n.react-flow__node-group.selectable:hover {\n  box-shadow: var(--xy-node-boxshadow-hover, var(--xy-node-boxshadow-hover-default));\n}\n.react-flow__node-input.selectable.selected,\n.react-flow__node-input.selectable:focus,\n.react-flow__node-input.selectable:focus-visible,\n.react-flow__node-default.selectable.selected,\n.react-flow__node-default.selectable:focus,\n.react-flow__node-default.selectable:focus-visible,\n.react-flow__node-output.selectable.selected,\n.react-flow__node-output.selectable:focus,\n.react-flow__node-output.selectable:focus-visible,\n.react-flow__node-group.selectable.selected,\n.react-flow__node-group.selectable:focus,\n.react-flow__node-group.selectable:focus-visible {\n  box-shadow: var(--xy-node-boxshadow-selected, var(--xy-node-boxshadow-selected-default));\n}\n.react-flow__node-group {\n  background-color: var(--xy-node-group-background-color, var(--xy-node-group-background-color-default));\n}\n.react-flow__nodesselection-rect,\n.react-flow__selection {\n  background: var(--xy-selection-background-color, var(--xy-selection-background-color-default));\n  border: var(--xy-selection-border, var(--xy-selection-border-default));\n}\n.react-flow__nodesselection-rect:focus,\n.react-flow__nodesselection-rect:focus-visible,\n.react-flow__selection:focus,\n.react-flow__selection:focus-visible {\n  outline: none;\n}\n.react-flow__controls-button:hover {\n  background: var( --xy-controls-button-background-color-hover-props, var(--xy-controls-button-background-color-hover, var(--xy-controls-button-background-color-hover-default)) );\n  color: var( --xy-controls-button-color-hover-props, var(--xy-controls-button-color-hover, var(--xy-controls-button-color-hover-default)) );\n}\n.react-flow__controls-button:disabled {\n  pointer-events: none;\n}\n.react-flow__controls-button:disabled svg {\n  fill-opacity: 0.4;\n}\n.react-flow__controls-button:last-child {\n  border-bottom: none;\n}\n.react-flow__controls.horizontal .react-flow__controls-button {\n  border-bottom: none;\n  border-right: 1px solid var( --xy-controls-button-border-color-props, var(--xy-controls-button-border-color, var(--xy-controls-button-border-color-default)) );\n}\n.react-flow__controls.horizontal .react-flow__controls-button:last-child {\n  border-right: none;\n}\n.react-flow__resize-control {\n  position: absolute;\n}\n.react-flow__resize-control.left,\n.react-flow__resize-control.right {\n  cursor: ew-resize;\n}\n.react-flow__resize-control.top,\n.react-flow__resize-control.bottom {\n  cursor: ns-resize;\n}\n.react-flow__resize-control.top.left,\n.react-flow__resize-control.bottom.right {\n  cursor: nwse-resize;\n}\n.react-flow__resize-control.bottom.left,\n.react-flow__resize-control.top.right {\n  cursor: nesw-resize;\n}\n.react-flow__resize-control.handle {\n  width: 5px;\n  height: 5px;\n  border: 1px solid #fff;\n  border-radius: 1px;\n  background-color: var(--xy-resize-background-color, var(--xy-resize-background-color-default));\n  translate: -50% -50%;\n}\n.react-flow__resize-control.handle.left {\n  left: 0;\n  top: 50%;\n}\n.react-flow__resize-control.handle.right {\n  left: 100%;\n  top: 50%;\n}\n.react-flow__resize-control.handle.top {\n  left: 50%;\n  top: 0;\n}\n.react-flow__resize-control.handle.bottom {\n  left: 50%;\n  top: 100%;\n}\n.react-flow__resize-control.handle.top.left {\n  left: 0;\n}\n.react-flow__resize-control.handle.bottom.left {\n  left: 0;\n}\n.react-flow__resize-control.handle.top.right {\n  left: 100%;\n}\n.react-flow__resize-control.handle.bottom.right {\n  left: 100%;\n}\n.react-flow__resize-control.line {\n  border-color: var(--xy-resize-background-color, var(--xy-resize-background-color-default));\n  border-width: 0;\n  border-style: solid;\n}\n.react-flow__resize-control.line.left,\n.react-flow__resize-control.line.right {\n  width: 1px;\n  transform: translate(-50%, 0);\n  top: 0;\n  height: 100%;\n}\n.react-flow__resize-control.line.left {\n  left: 0;\n  border-left-width: 1px;\n}\n.react-flow__resize-control.line.right {\n  left: 100%;\n  border-right-width: 1px;\n}\n.react-flow__resize-control.line.top,\n.react-flow__resize-control.line.bottom {\n  height: 1px;\n  transform: translate(0, -50%);\n  left: 0;\n  width: 100%;\n}\n.react-flow__resize-control.line.top {\n  top: 0;\n  border-top-width: 1px;\n}\n.react-flow__resize-control.line.bottom {\n  border-bottom-width: 1px;\n  top: 100%;\n}\n.react-flow__edge-textbg {\n  fill: var(--xy-edge-label-background-color, var(--xy-edge-label-background-color-default));\n}\n.react-flow__edge-text {\n  fill: var(--xy-edge-label-color, var(--xy-edge-label-color-default));\n}\n\n/* node_modules/.pnpm/maplibre-gl@5.24.1/node_modules/maplibre-gl/dist/maplibre-gl.css */\n.maplibregl-map {\n  font:\n    12px/20px Helvetica Neue,\n    Arial,\n    Helvetica,\n    sans-serif;\n  overflow: hidden;\n  position: relative;\n  -webkit-tap-highlight-color: rgb(0 0 0/0);\n}\n.maplibregl-canvas {\n  left: 0;\n  position: absolute;\n  top: 0;\n}\n.maplibregl-map:fullscreen {\n  height: 100%;\n  width: 100%;\n}\n.maplibregl-ctrl-group button.maplibregl-ctrl-compass {\n  touch-action: none;\n}\n.maplibregl-canvas-container.maplibregl-interactive,\n.maplibregl-ctrl-group button.maplibregl-ctrl-compass {\n  cursor: grab;\n  -webkit-user-select: none;\n  -moz-user-select: none;\n  user-select: none;\n}\n.maplibregl-canvas-container.maplibregl-interactive.maplibregl-track-pointer {\n  cursor: pointer;\n}\n.maplibregl-canvas-container.maplibregl-interactive:active,\n.maplibregl-ctrl-group button.maplibregl-ctrl-compass:active {\n  cursor: grabbing;\n}\n.maplibregl-canvas-container.maplibregl-touch-zoom-rotate,\n.maplibregl-canvas-container.maplibregl-touch-zoom-rotate .maplibregl-canvas {\n  touch-action: pan-x pan-y;\n}\n.maplibregl-canvas-container.maplibregl-touch-drag-pan,\n.maplibregl-canvas-container.maplibregl-touch-drag-pan .maplibregl-canvas {\n  touch-action: pinch-zoom;\n}\n.maplibregl-canvas-container.maplibregl-touch-zoom-rotate.maplibregl-touch-drag-pan,\n.maplibregl-canvas-container.maplibregl-touch-zoom-rotate.maplibregl-touch-drag-pan .maplibregl-canvas {\n  touch-action: none;\n}\n.maplibregl-canvas-container.maplibregl-touch-drag-pan.maplibregl-cooperative-gestures,\n.maplibregl-canvas-container.maplibregl-touch-drag-pan.maplibregl-cooperative-gestures .maplibregl-canvas {\n  touch-action: pan-x pan-y;\n}\n.maplibregl-ctrl-bottom-left,\n.maplibregl-ctrl-bottom-right,\n.maplibregl-ctrl-top-left,\n.maplibregl-ctrl-top-right {\n  pointer-events: none;\n  position: absolute;\n  z-index: 2;\n}\n.maplibregl-ctrl-top-left {\n  left: 0;\n  top: 0;\n}\n.maplibregl-ctrl-top-right {\n  right: 0;\n  top: 0;\n}\n.maplibregl-ctrl-bottom-left {\n  bottom: 0;\n  left: 0;\n}\n.maplibregl-ctrl-bottom-right {\n  bottom: 0;\n  right: 0;\n}\n.maplibregl-ctrl {\n  clear: both;\n  pointer-events: auto;\n  transform: translate(0);\n}\n.maplibregl-ctrl-top-left .maplibregl-ctrl {\n  float: left;\n  margin: 10px 0 0 10px;\n}\n.maplibregl-ctrl-top-right .maplibregl-ctrl {\n  float: right;\n  margin: 10px 10px 0 0;\n}\n.maplibregl-ctrl-bottom-left .maplibregl-ctrl {\n  float: left;\n  margin: 0 0 10px 10px;\n}\n.maplibregl-ctrl-bottom-right .maplibregl-ctrl {\n  float: right;\n  margin: 0 10px 10px 0;\n}\n.maplibregl-ctrl-group {\n  background: #fff;\n  border-radius: 4px;\n}\n.maplibregl-ctrl-group:not(:empty) {\n  box-shadow: 0 0 0 2px rgba(0, 0, 0, .1);\n}\n@media (forced-colors: active) {\n  .maplibregl-ctrl-group:not(:empty) {\n    box-shadow: 0 0 0 2px ButtonText;\n  }\n}\n.maplibregl-ctrl-group button {\n  background-color: transparent;\n  border: 0;\n  box-sizing: border-box;\n  cursor: pointer;\n  display: block;\n  height: 29px;\n  outline: none;\n  padding: 0;\n  width: 29px;\n}\n.maplibregl-ctrl-group button + button {\n  border-top: 1px solid #ddd;\n}\n.maplibregl-ctrl button .maplibregl-ctrl-icon {\n  background-position: 50%;\n  background-repeat: no-repeat;\n  display: block;\n  height: 100%;\n  width: 100%;\n}\n@media (forced-colors: active) {\n  .maplibregl-ctrl-icon {\n    background-color: transparent;\n  }\n  .maplibregl-ctrl-group button + button {\n    border-top: 1px solid ButtonText;\n  }\n}\n.maplibregl-ctrl button::-moz-focus-inner {\n  border: 0;\n  padding: 0;\n}\n.maplibregl-ctrl-attrib-button:focus,\n.maplibregl-ctrl-group button:focus {\n  box-shadow: 0 0 2px 2px #0096ff;\n}\n.maplibregl-ctrl button:disabled {\n  cursor: not-allowed;\n}\n.maplibregl-ctrl button:disabled .maplibregl-ctrl-icon {\n  opacity: .25;\n}\n@media (hover: hover) {\n  .maplibregl-ctrl button:not(:disabled):hover {\n    background-color: rgba(0, 0, 0, .05);\n  }\n}\n.maplibregl-ctrl button:not(:disabled):active {\n  background-color: rgba(0, 0, 0, .05);\n}\n.maplibregl-ctrl-group button:focus:focus-visible {\n  box-shadow: 0 0 2px 2px #0096ff;\n}\n.maplibregl-ctrl-group button:focus:not(:focus-visible) {\n  box-shadow: none;\n}\n.maplibregl-ctrl-group button:focus:first-child {\n  border-radius: 4px 4px 0 0;\n}\n.maplibregl-ctrl-group button:focus:last-child {\n  border-radius: 0 0 4px 4px;\n}\n.maplibregl-ctrl-group button:focus:only-child {\n  border-radius: inherit;\n}\n.maplibregl-ctrl button.maplibregl-ctrl-zoom-out .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23333' viewBox='0 0 29 29'%3E%3Cpath d='M10 13c-.75 0-1.5.75-1.5 1.5S9.25 16 10 16h9c.75 0 1.5-.75 1.5-1.5S19.75 13 19 13z'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-zoom-in .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23333' viewBox='0 0 29 29'%3E%3Cpath d='M14.5 8.5c-.75 0-1.5.75-1.5 1.5v3h-3c-.75 0-1.5.75-1.5 1.5S9.25 16 10 16h3v3c0 .75.75 1.5 1.5 1.5S16 19.75 16 19v-3h3c.75 0 1.5-.75 1.5-1.5S19.75 13 19 13h-3v-3c0-.75-.75-1.5-1.5-1.5'/%3E%3C/svg%3E\");\n}\n@media (forced-colors: active) {\n  .maplibregl-ctrl button.maplibregl-ctrl-zoom-out .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23fff' viewBox='0 0 29 29'%3E%3Cpath d='M10 13c-.75 0-1.5.75-1.5 1.5S9.25 16 10 16h9c.75 0 1.5-.75 1.5-1.5S19.75 13 19 13z'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-zoom-in .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23fff' viewBox='0 0 29 29'%3E%3Cpath d='M14.5 8.5c-.75 0-1.5.75-1.5 1.5v3h-3c-.75 0-1.5.75-1.5 1.5S9.25 16 10 16h3v3c0 .75.75 1.5 1.5 1.5S16 19.75 16 19v-3h3c.75 0 1.5-.75 1.5-1.5S19.75 13 19 13h-3v-3c0-.75-.75-1.5-1.5-1.5'/%3E%3C/svg%3E\");\n  }\n}\n@media (forced-colors: active) and (prefers-color-scheme: light) {\n  .maplibregl-ctrl button.maplibregl-ctrl-zoom-out .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' viewBox='0 0 29 29'%3E%3Cpath d='M10 13c-.75 0-1.5.75-1.5 1.5S9.25 16 10 16h9c.75 0 1.5-.75 1.5-1.5S19.75 13 19 13z'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-zoom-in .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' viewBox='0 0 29 29'%3E%3Cpath d='M14.5 8.5c-.75 0-1.5.75-1.5 1.5v3h-3c-.75 0-1.5.75-1.5 1.5S9.25 16 10 16h3v3c0 .75.75 1.5 1.5 1.5S16 19.75 16 19v-3h3c.75 0 1.5-.75 1.5-1.5S19.75 13 19 13h-3v-3c0-.75-.75-1.5-1.5-1.5'/%3E%3C/svg%3E\");\n  }\n}\n.maplibregl-ctrl button.maplibregl-ctrl-fullscreen .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23333' viewBox='0 0 29 29'%3E%3Cpath d='M24 16v5.5c0 1.75-.75 2.5-2.5 2.5H16v-1l3-1.5-4-5.5 1-1 5.5 4 1.5-3zM6 16l1.5 3 5.5-4 1 1-4 5.5 3 1.5v1H7.5C5.75 24 5 23.25 5 21.5V16zm7-11v1l-3 1.5 4 5.5-1 1-5.5-4L6 13H5V7.5C5 5.75 5.75 5 7.5 5zm11 2.5c0-1.75-.75-2.5-2.5-2.5H16v1l3 1.5-4 5.5 1 1 5.5-4 1.5 3h1z'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-shrink .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' viewBox='0 0 29 29'%3E%3Cpath d='M18.5 16c-1.75 0-2.5.75-2.5 2.5V24h1l1.5-3 5.5 4 1-1-4-5.5 3-1.5v-1zM13 18.5c0-1.75-.75-2.5-2.5-2.5H5v1l3 1.5L4 24l1 1 5.5-4 1.5 3h1zm3-8c0 1.75.75 2.5 2.5 2.5H24v-1l-3-1.5L25 5l-1-1-5.5 4L17 5h-1zM10.5 13c1.75 0 2.5-.75 2.5-2.5V5h-1l-1.5 3L5 4 4 5l4 5.5L5 12v1z'/%3E%3C/svg%3E\");\n}\n@media (forced-colors: active) {\n  .maplibregl-ctrl button.maplibregl-ctrl-fullscreen .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23fff' viewBox='0 0 29 29'%3E%3Cpath d='M24 16v5.5c0 1.75-.75 2.5-2.5 2.5H16v-1l3-1.5-4-5.5 1-1 5.5 4 1.5-3zM6 16l1.5 3 5.5-4 1 1-4 5.5 3 1.5v1H7.5C5.75 24 5 23.25 5 21.5V16zm7-11v1l-3 1.5 4 5.5-1 1-5.5-4L6 13H5V7.5C5 5.75 5.75 5 7.5 5zm11 2.5c0-1.75-.75-2.5-2.5-2.5H16v1l3 1.5-4 5.5 1 1 5.5-4 1.5 3h1z'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-shrink .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23fff' viewBox='0 0 29 29'%3E%3Cpath d='M18.5 16c-1.75 0-2.5.75-2.5 2.5V24h1l1.5-3 5.5 4 1-1-4-5.5 3-1.5v-1zM13 18.5c0-1.75-.75-2.5-2.5-2.5H5v1l3 1.5L4 24l1 1 5.5-4 1.5 3h1zm3-8c0 1.75.75 2.5 2.5 2.5H24v-1l-3-1.5L25 5l-1-1-5.5 4L17 5h-1zM10.5 13c1.75 0 2.5-.75 2.5-2.5V5h-1l-1.5 3L5 4 4 5l4 5.5L5 12v1z'/%3E%3C/svg%3E\");\n  }\n}\n@media (forced-colors: active) and (prefers-color-scheme: light) {\n  .maplibregl-ctrl button.maplibregl-ctrl-fullscreen .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' viewBox='0 0 29 29'%3E%3Cpath d='M24 16v5.5c0 1.75-.75 2.5-2.5 2.5H16v-1l3-1.5-4-5.5 1-1 5.5 4 1.5-3zM6 16l1.5 3 5.5-4 1 1-4 5.5 3 1.5v1H7.5C5.75 24 5 23.25 5 21.5V16zm7-11v1l-3 1.5 4 5.5-1 1-5.5-4L6 13H5V7.5C5 5.75 5.75 5 7.5 5zm11 2.5c0-1.75-.75-2.5-2.5-2.5H16v1l3 1.5-4 5.5 1 1 5.5-4 1.5 3h1z'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-shrink .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' viewBox='0 0 29 29'%3E%3Cpath d='M18.5 16c-1.75 0-2.5.75-2.5 2.5V24h1l1.5-3 5.5 4 1-1-4-5.5 3-1.5v-1zM13 18.5c0-1.75-.75-2.5-2.5-2.5H5v1l3 1.5L4 24l1 1 5.5-4 1.5 3h1zm3-8c0 1.75.75 2.5 2.5 2.5H24v-1l-3-1.5L25 5l-1-1-5.5 4L17 5h-1zM10.5 13c1.75 0 2.5-.75 2.5-2.5V5h-1l-1.5 3L5 4 4 5l4 5.5L5 12v1z'/%3E%3C/svg%3E\");\n  }\n}\n.maplibregl-ctrl button.maplibregl-ctrl-compass .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23333' viewBox='0 0 29 29'%3E%3Cpath d='m10.5 14 4-8 4 8z'/%3E%3Cpath fill='%23ccc' d='m10.5 16 4 8 4-8z'/%3E%3C/svg%3E\");\n}\n@media (forced-colors: active) {\n  .maplibregl-ctrl button.maplibregl-ctrl-compass .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23fff' viewBox='0 0 29 29'%3E%3Cpath d='m10.5 14 4-8 4 8z'/%3E%3Cpath fill='%23ccc' d='m10.5 16 4 8 4-8z'/%3E%3C/svg%3E\");\n  }\n}\n@media (forced-colors: active) and (prefers-color-scheme: light) {\n  .maplibregl-ctrl button.maplibregl-ctrl-compass .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' viewBox='0 0 29 29'%3E%3Cpath d='m10.5 14 4-8 4 8z'/%3E%3Cpath fill='%23ccc' d='m10.5 16 4 8 4-8z'/%3E%3C/svg%3E\");\n  }\n}\n.maplibregl-ctrl button.maplibregl-ctrl-globe .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' fill='none' stroke='%23333' viewBox='0 0 22 22'%3E%3Ccircle cx='11' cy='11' r='8.5'/%3E%3Cpath d='M17.5 11c0 4.819-3.02 8.5-6.5 8.5S4.5 15.819 4.5 11 7.52 2.5 11 2.5s6.5 3.681 6.5 8.5Z'/%3E%3Cpath d='M13.5 11c0 2.447-.331 4.64-.853 6.206-.262.785-.562 1.384-.872 1.777-.314.399-.58.517-.775.517s-.461-.118-.775-.517c-.31-.393-.61-.992-.872-1.777C8.831 15.64 8.5 13.446 8.5 11s.331-4.64.853-6.206c.262-.785.562-1.384.872-1.777.314-.399.58-.517.775-.517s.461.118.775.517c.31.393.61.992.872 1.777.522 1.565.853 3.76.853 6.206Z'/%3E%3Cpath d='M11 7.5c-1.909 0-3.622-.166-4.845-.428-.616-.132-1.08-.283-1.379-.434a1.3 1.3 0 0 1-.224-.138q.07-.058.224-.138c.299-.151.763-.302 1.379-.434C7.378 5.666 9.091 5.5 11 5.5s3.622.166 4.845.428c.616.132 1.08.283 1.379.434.105.053.177.1.224.138q-.07.058-.224.138c-.299.151-.763.302-1.379.434-1.223.262-2.936.428-4.845.428ZM4.486 6.436ZM11 16.5c-1.909 0-3.622-.166-4.845-.428-.616-.132-1.08-.283-1.379-.434a1.3 1.3 0 0 1-.224-.138 1.3 1.3 0 0 1 .224-.138c.299-.151.763-.302 1.379-.434C7.378 14.666 9.091 14.5 11 14.5s3.622.166 4.845.428c.616.132 1.08.283 1.379.434.105.053.177.1.224.138a1.3 1.3 0 0 1-.224.138c-.299.151-.763.302-1.379.434-1.223.262-2.936.428-4.845.428Zm-6.514-1.064ZM11 12.5c-2.46 0-4.672-.222-6.255-.574-.796-.177-1.406-.38-1.805-.59a1.5 1.5 0 0 1-.39-.272.3.3 0 0 1-.047-.064.3.3 0 0 1 .048-.064c.066-.073.189-.167.389-.272.399-.21 1.009-.413 1.805-.59C6.328 9.722 8.54 9.5 11 9.5s4.672.222 6.256.574c.795.177 1.405.38 1.804.59.2.105.323.2.39.272a.3.3 0 0 1 .047.064.3.3 0 0 1-.048.064 1.4 1.4 0 0 1-.389.272c-.399.21-1.009.413-1.804.59-1.584.352-3.796.574-6.256.574Zm-8.501-1.51v.002zm0 .018v.002zm17.002.002v-.002zm0-.018v-.002z'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-globe-enabled .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' fill='none' stroke='%2333b5e5' viewBox='0 0 22 22'%3E%3Ccircle cx='11' cy='11' r='8.5'/%3E%3Cpath d='M17.5 11c0 4.819-3.02 8.5-6.5 8.5S4.5 15.819 4.5 11 7.52 2.5 11 2.5s6.5 3.681 6.5 8.5Z'/%3E%3Cpath d='M13.5 11c0 2.447-.331 4.64-.853 6.206-.262.785-.562 1.384-.872 1.777-.314.399-.58.517-.775.517s-.461-.118-.775-.517c-.31-.393-.61-.992-.872-1.777C8.831 15.64 8.5 13.446 8.5 11s.331-4.64.853-6.206c.262-.785.562-1.384.872-1.777.314-.399.58-.517.775-.517s.461.118.775.517c.31.393.61.992.872 1.777.522 1.565.853 3.76.853 6.206Z'/%3E%3Cpath d='M11 7.5c-1.909 0-3.622-.166-4.845-.428-.616-.132-1.08-.283-1.379-.434a1.3 1.3 0 0 1-.224-.138q.07-.058.224-.138c.299-.151.763-.302 1.379-.434C7.378 5.666 9.091 5.5 11 5.5s3.622.166 4.845.428c.616.132 1.08.283 1.379.434.105.053.177.1.224.138q-.07.058-.224.138c-.299.151-.763.302-1.379.434-1.223.262-2.936.428-4.845.428ZM4.486 6.436ZM11 16.5c-1.909 0-3.622-.166-4.845-.428-.616-.132-1.08-.283-1.379-.434a1.3 1.3 0 0 1-.224-.138 1.3 1.3 0 0 1 .224-.138c.299-.151.763-.302 1.379-.434C7.378 14.666 9.091 14.5 11 14.5s3.622.166 4.845.428c.616.132 1.08.283 1.379.434.105.053.177.1.224.138a1.3 1.3 0 0 1-.224.138c-.299.151-.763.302-1.379.434-1.223.262-2.936.428-4.845.428Zm-6.514-1.064ZM11 12.5c-2.46 0-4.672-.222-6.255-.574-.796-.177-1.406-.38-1.805-.59a1.5 1.5 0 0 1-.39-.272.3.3 0 0 1-.047-.064.3.3 0 0 1 .048-.064c.066-.073.189-.167.389-.272.399-.21 1.009-.413 1.805-.59C6.328 9.722 8.54 9.5 11 9.5s4.672.222 6.256.574c.795.177 1.405.38 1.804.59.2.105.323.2.39.272a.3.3 0 0 1 .047.064.3.3 0 0 1-.048.064 1.4 1.4 0 0 1-.389.272c-.399.21-1.009.413-1.804.59-1.584.352-3.796.574-6.256.574Zm-8.501-1.51v.002zm0 .018v.002zm17.002.002v-.002zm0-.018v-.002z'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-terrain .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' fill='%23333' viewBox='0 0 22 22'%3E%3Cpath d='m1.754 13.406 4.453-4.851 3.09 3.09 3.281 3.277.969-.969-3.309-3.312 3.844-4.121 6.148 6.886h1.082v-.855l-7.207-8.07-4.84 5.187L6.169 6.57l-5.48 5.965v.871ZM.688 16.844h20.625v1.375H.688Zm0 0'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-terrain-enabled .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' fill='%2333b5e5' viewBox='0 0 22 22'%3E%3Cpath d='m1.754 13.406 4.453-4.851 3.09 3.09 3.281 3.277.969-.969-3.309-3.312 3.844-4.121 6.148 6.886h1.082v-.855l-7.207-8.07-4.84 5.187L6.169 6.57l-5.48 5.965v.871ZM.688 16.844h20.625v1.375H.688Zm0 0'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-geolocate .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23333' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-geolocate:disabled .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23aaa' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3Cpath fill='red' d='m14 5 1 1-9 9-1-1z'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-geolocate.maplibregl-ctrl-geolocate-active .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%2333b5e5' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-geolocate.maplibregl-ctrl-geolocate-active-error .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23e58978' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-geolocate.maplibregl-ctrl-geolocate-background .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%2333b5e5' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-geolocate.maplibregl-ctrl-geolocate-background-error .maplibregl-ctrl-icon {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23e54e33' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3C/svg%3E\");\n}\n.maplibregl-ctrl button.maplibregl-ctrl-geolocate.maplibregl-ctrl-geolocate-waiting .maplibregl-ctrl-icon {\n  animation: maplibregl-spin 2s linear infinite;\n}\n@media (forced-colors: active) {\n  .maplibregl-ctrl button.maplibregl-ctrl-geolocate .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23fff' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-geolocate:disabled .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23999' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3Cpath fill='red' d='m14 5 1 1-9 9-1-1z'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-geolocate.maplibregl-ctrl-geolocate-active .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%2333b5e5' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-geolocate.maplibregl-ctrl-geolocate-active-error .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23e58978' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-geolocate.maplibregl-ctrl-geolocate-background .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%2333b5e5' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-geolocate.maplibregl-ctrl-geolocate-background-error .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23e54e33' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3C/svg%3E\");\n  }\n}\n@media (forced-colors: active) and (prefers-color-scheme: light) {\n  .maplibregl-ctrl button.maplibregl-ctrl-geolocate .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3C/svg%3E\");\n  }\n  .maplibregl-ctrl button.maplibregl-ctrl-geolocate:disabled .maplibregl-ctrl-icon {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='29' height='29' fill='%23666' viewBox='0 0 20 20'%3E%3Cpath d='M10 4C9 4 9 5 9 5v.1A5 5 0 0 0 5.1 9H5s-1 0-1 1 1 1 1 1h.1A5 5 0 0 0 9 14.9v.1s0 1 1 1 1-1 1-1v-.1a5 5 0 0 0 3.9-3.9h.1s1 0 1-1-1-1-1-1h-.1A5 5 0 0 0 11 5.1V5s0-1-1-1m0 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3Cpath fill='red' d='m14 5 1 1-9 9-1-1z'/%3E%3C/svg%3E\");\n  }\n}\n@keyframes maplibregl-spin {\n  0% {\n    transform: rotate(0deg);\n  }\n  to {\n    transform: rotate(1turn);\n  }\n}\na.maplibregl-ctrl-logo {\n  background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='23' fill='none'%3E%3Cpath fill='%23000' fill-opacity='.4' fill-rule='evenodd' d='M17.408 16.796h-1.827l2.501-12.095h.198l3.324 6.533.988 2.19.988-2.19 3.258-6.533h.181l2.6 12.095h-1.81l-1.218-5.644-.362-1.71-.658 1.71-2.929 5.644h-.098l-2.914-5.644-.757-1.71-.345 1.71zm1.958-3.42-.726 3.663a1.255 1.255 0 0 1-1.232 1.011h-1.827a1.255 1.255 0 0 1-1.229-1.509l2.501-12.095a1.255 1.255 0 0 1 1.23-1.001h.197a1.25 1.25 0 0 1 1.12.685l3.19 6.273 3.125-6.263a1.25 1.25 0 0 1 1.123-.695h.181a1.255 1.255 0 0 1 1.227.991l1.443 6.71a5 5 0 0 1 .314-.787l.009-.016a4.6 4.6 0 0 1 1.777-1.887c.782-.46 1.668-.667 2.611-.667a4.6 4.6 0 0 1 1.7.32l.306.134c.21-.16.474-.256.759-.256h1.694a1.255 1.255 0 0 1 1.212.925 1.255 1.255 0 0 1 1.212-.925h1.711c.284 0 .545.094.755.252.613-.3 1.312-.45 2.075-.45 1.356 0 2.557.445 3.482 1.4q.47.48.763 1.064V4.701a1.255 1.255 0 0 1 1.255-1.255h1.86A1.255 1.255 0 0 1 54.44 4.7v9.194h2.217c.19 0 .37.043.532.118v-4.77c0-.356.147-.678.385-.906a2.42 2.42 0 0 1-.682-1.71c0-.665.267-1.253.735-1.7a2.45 2.45 0 0 1 1.722-.674 2.43 2.43 0 0 1 1.705.675q.318.302.504.683V4.7a1.255 1.255 0 0 1 1.255-1.255h1.744A1.255 1.255 0 0 1 65.812 4.7v3.335a4.8 4.8 0 0 1 1.526-.246c.938 0 1.817.214 2.59.69a4.47 4.47 0 0 1 1.67 1.743v-.98a1.255 1.255 0 0 1 1.256-1.256h1.777c.233 0 .451.064.639.174a3.4 3.4 0 0 1 1.567-.372c.346 0 .861.02 1.285.232a1.25 1.25 0 0 1 .689 1.004 4.7 4.7 0 0 1 .853-.588c.795-.44 1.675-.647 2.61-.647 1.385 0 2.65.39 3.525 1.396.836.938 1.168 2.173 1.168 3.528q-.001.515-.056 1.051a1.255 1.255 0 0 1-.947 1.09l.408.952a1.255 1.255 0 0 1-.477 1.552c-.418.268-.92.463-1.458.612-.613.171-1.304.244-2.049.244-1.06 0-2.043-.207-2.886-.698l-.015-.008c-.798-.48-1.419-1.135-1.818-1.963l-.004-.008a5.8 5.8 0 0 1-.548-2.512q0-.429.053-.843a1.3 1.3 0 0 1-.333-.086l-.166-.004c-.223 0-.426.062-.643.228-.03.024-.142.139-.142.59v3.883a1.255 1.255 0 0 1-1.256 1.256h-1.777a1.255 1.255 0 0 1-1.256-1.256V15.69l-.032.057a4.8 4.8 0 0 1-1.86 1.833 5.04 5.04 0 0 1-2.484.634 4.5 4.5 0 0 1-1.935-.424 1.25 1.25 0 0 1-.764.258h-1.71a1.255 1.255 0 0 1-1.256-1.255V7.687a2.4 2.4 0 0 1-.428.625c.253.23.412.561.412.93v7.553a1.255 1.255 0 0 1-1.256 1.255h-1.843a1.25 1.25 0 0 1-.894-.373c-.228.23-.544.373-.894.373H51.32a1.255 1.255 0 0 1-1.256-1.255v-1.251l-.061.117a4.7 4.7 0 0 1-1.782 1.884 4.77 4.77 0 0 1-2.485.67 5.6 5.6 0 0 1-1.485-.188l.009 2.764a1.255 1.255 0 0 1-1.255 1.259h-1.729a1.255 1.255 0 0 1-1.255-1.255v-3.537a1.255 1.255 0 0 1-1.167.793h-1.679a1.25 1.25 0 0 1-.77-.263 4.5 4.5 0 0 1-1.945.429c-.885 0-1.724-.21-2.495-.632l-.017-.01a5 5 0 0 1-1.081-.836 1.255 1.255 0 0 1-1.254 1.312h-1.81a1.255 1.255 0 0 1-1.228-.99l-.782-3.625-2.044 3.939a1.25 1.25 0 0 1-1.115.676h-.098a1.25 1.25 0 0 1-1.116-.68l-2.061-3.994zM35.92 16.63l.207-.114.223-.15q.493-.356.735-.785l.061-.118.033 1.332h1.678V9.242h-1.694l-.033 1.267q-.133-.329-.526-.658l-.032-.028a3.2 3.2 0 0 0-.668-.428l-.27-.12a3.3 3.3 0 0 0-1.235-.23q-1.136-.001-1.974.493a3.36 3.36 0 0 0-1.3 1.382q-.445.89-.444 2.074 0 1.2.51 2.107a3.8 3.8 0 0 0 1.382 1.381 3.9 3.9 0 0 0 1.893.477q.795 0 1.455-.33zm-2.789-5.38q-.576.675-.575 1.762 0 1.102.559 1.794.576.675 1.645.675a2.25 2.25 0 0 0 .934-.19 2.2 2.2 0 0 0 .468-.29l.178-.161a2.2 2.2 0 0 0 .397-.561q.244-.5.244-1.15v-.115q0-.708-.296-1.267l-.043-.077a2.2 2.2 0 0 0-.633-.709l-.13-.086-.047-.028a2.1 2.1 0 0 0-1.073-.285q-1.052 0-1.629.692zm2.316 2.706c.163-.17.28-.407.28-.83v-.114c0-.292-.06-.508-.15-.68a.96.96 0 0 0-.353-.389.85.85 0 0 0-.464-.127c-.4 0-.56.114-.664.239l-.01.012c-.148.174-.275.45-.275.945 0 .506.122.801.27.99.097.11.266.224.68.224.303 0 .504-.09.687-.269zm7.545 1.705a2.6 2.6 0 0 0 .331.423q.319.33.755.548l.173.074q.65.255 1.49.255 1.02 0 1.844-.493a3.45 3.45 0 0 0 1.316-1.4q.493-.904.493-2.089 0-1.909-.988-2.913-.988-1.02-2.584-1.02-.898 0-1.575.347a3 3 0 0 0-.415.262l-.199.166a3.4 3.4 0 0 0-.64.82V9.242h-1.712v11.553h1.729l-.017-5.134zm.53-1.138q.206.29.48.5l.155.11.053.034q.51.296 1.119.297 1.07 0 1.645-.675.577-.69.576-1.762 0-1.119-.576-1.777-.558-.675-1.645-.675-.435 0-.835.16a2 2 0 0 0-.284.136 2 2 0 0 0-.363.254 2.2 2.2 0 0 0-.46.569l-.082.162a2.6 2.6 0 0 0-.213 1.072v.115q0 .707.296 1.267l.135.211zm.964-.818a1.1 1.1 0 0 0 .367.385.94.94 0 0 0 .476.118c.423 0 .59-.117.687-.23.159-.194.28-.478.28-.95 0-.53-.133-.8-.266-.952l-.021-.025c-.078-.094-.231-.221-.68-.221a1 1 0 0 0-.503.135l-.012.007a.86.86 0 0 0-.335.343c-.073.133-.132.324-.132.614v.115a1.4 1.4 0 0 0 .14.66zm15.7-6.222q.347-.346.346-.856a1.05 1.05 0 0 0-.345-.79 1.18 1.18 0 0 0-.84-.329q-.51 0-.855.33a1.05 1.05 0 0 0-.346.79q0 .51.346.855.345.346.856.346.51 0 .839-.346zm4.337 9.314.033-1.332q.191.403.59.747l.098.081a4 4 0 0 0 .316.224l.223.122a3.2 3.2 0 0 0 1.44.322 3.8 3.8 0 0 0 1.875-.477 3.5 3.5 0 0 0 1.382-1.366q.527-.89.526-2.09 0-1.184-.444-2.073a3.24 3.24 0 0 0-1.283-1.399q-.823-.51-1.942-.51a3.5 3.5 0 0 0-1.527.344l-.086.043-.165.09a3 3 0 0 0-.33.214q-.432.315-.656.707a2 2 0 0 0-.099.198l.082-1.283V4.701h-1.744v12.095zm.473-2.509a2.5 2.5 0 0 0 .566.7q.117.098.245.18l.144.08a2.1 2.1 0 0 0 .975.232q1.07 0 1.645-.675.576-.69.576-1.778 0-1.102-.576-1.777-.56-.691-1.645-.692a2.2 2.2 0 0 0-1.015.235q-.22.113-.415.282l-.15.142a2.1 2.1 0 0 0-.42.594q-.223.479-.223 1.1v.115q0 .705.293 1.26zm2.616-.293c.157-.191.28-.479.28-.967 0-.51-.13-.79-.276-.961l-.021-.026c-.082-.1-.232-.225-.67-.225a.87.87 0 0 0-.681.279l-.012.011c-.154.155-.274.38-.274.807v.115c0 .285.057.499.144.669a1.1 1.1 0 0 0 .367.405c.137.082.28.123.455.123.423 0 .59-.118.686-.23zm8.266-3.013q.345-.13.724-.14l.069-.002q.493 0 .642.099l.247-1.794q-.196-.099-.717-.099a2.3 2.3 0 0 0-.545.063 2 2 0 0 0-.411.148 2.2 2.2 0 0 0-.4.249 2.5 2.5 0 0 0-.485.499 2.7 2.7 0 0 0-.32.581l-.05.137v-1.48h-1.778v7.553h1.777v-3.884q0-.546.159-.943a1.5 1.5 0 0 1 .466-.636 2.5 2.5 0 0 1 .399-.253 2 2 0 0 1 .224-.099zm9.784 2.656.05-.922q0-1.743-.856-2.698-.838-.97-2.584-.97-1.119-.001-2.007.493a3.46 3.46 0 0 0-1.4 1.382q-.493.906-.493 2.106 0 1.07.428 1.975.428.89 1.332 1.432.906.526 2.255.526.973 0 1.668-.185l.044-.012.135-.04q.613-.184.984-.421l-.542-1.267q-.3.162-.642.274l-.297.087q-.51.131-1.3.131-.954 0-1.497-.444a1.6 1.6 0 0 1-.192-.193q-.366-.44-.512-1.234l-.004-.021zm-5.427-1.256-.003.022h3.752v-.138q-.011-.727-.288-1.118a1 1 0 0 0-.156-.176q-.46-.428-1.316-.428-.986 0-1.494.604-.379.45-.494 1.234zm-27.053 2.77V4.7h-1.86v12.095h5.333V15.15zm7.103-5.908v7.553h-1.843V9.242h1.843z'/%3E%3Cpath fill='%23fff' d='m19.63 11.151-.757-1.71-.345 1.71-1.12 5.644h-1.827L18.083 4.7h.197l3.325 6.533.988 2.19.988-2.19L26.839 4.7h.181l2.6 12.095h-1.81l-1.218-5.644-.362-1.71-.658 1.71-2.93 5.644h-.098l-2.913-5.644zm14.836 5.81q-1.02 0-1.893-.478a3.8 3.8 0 0 1-1.381-1.382q-.51-.906-.51-2.106 0-1.185.444-2.074a3.36 3.36 0 0 1 1.3-1.382q.839-.494 1.974-.494a3.3 3.3 0 0 1 1.234.231 3.3 3.3 0 0 1 .97.575q.396.33.527.659l.033-1.267h1.694v7.553H37.18l-.033-1.332q-.279.593-1.02 1.053a3.17 3.17 0 0 1-1.662.444zm.296-1.482q.938 0 1.58-.642.642-.66.642-1.711v-.115q0-.708-.296-1.267a2.2 2.2 0 0 0-.807-.872 2.1 2.1 0 0 0-1.119-.313q-1.053 0-1.629.692-.575.675-.575 1.76 0 1.103.559 1.795.577.675 1.645.675zm6.521-6.237h1.711v1.4q.906-1.597 2.83-1.597 1.596 0 2.584 1.02.988 1.005.988 2.914 0 1.185-.493 2.09a3.46 3.46 0 0 1-1.316 1.399 3.5 3.5 0 0 1-1.844.493q-.954 0-1.662-.329a2.67 2.67 0 0 1-1.086-.97l.017 5.134h-1.728zm4.048 6.22q1.07 0 1.645-.674.577-.69.576-1.762 0-1.119-.576-1.777-.558-.675-1.645-.675-.592 0-1.12.296-.51.28-.822.823-.296.527-.296 1.234v.115q0 .708.296 1.267.313.543.823.855.51.296 1.119.297z'/%3E%3Cpath fill='%23e1e3e9' d='M51.325 4.7h1.86v10.45h3.473v1.646h-5.333zm7.12 4.542h1.843v7.553h-1.843zm.905-1.415a1.16 1.16 0 0 1-.856-.346 1.17 1.17 0 0 1-.346-.856 1.05 1.05 0 0 1 .346-.79q.346-.329.856-.329.494 0 .839.33a1.05 1.05 0 0 1 .345.79 1.16 1.16 0 0 1-.345.855q-.33.346-.84.346zm7.875 9.133a3.17 3.17 0 0 1-1.662-.444q-.723-.46-1.004-1.053l-.033 1.332h-1.71V4.701h1.743v4.657l-.082 1.283q.279-.658 1.086-1.119a3.5 3.5 0 0 1 1.778-.477q1.119 0 1.942.51a3.24 3.24 0 0 1 1.283 1.4q.445.888.444 2.072 0 1.201-.526 2.09a3.5 3.5 0 0 1-1.382 1.366 3.8 3.8 0 0 1-1.876.477zm-.296-1.481q1.069 0 1.645-.675.577-.69.577-1.778 0-1.102-.577-1.776-.56-.691-1.645-.692a2.12 2.12 0 0 0-1.58.659q-.642.641-.642 1.694v.115q0 .71.296 1.267a2.4 2.4 0 0 0 .807.872 2.1 2.1 0 0 0 1.119.313zm5.927-6.237h1.777v1.481q.263-.757.856-1.217a2.14 2.14 0 0 1 1.349-.46q.527 0 .724.098l-.247 1.794q-.149-.099-.642-.099-.774 0-1.416.494-.626.493-.626 1.58v3.883h-1.777V9.242zm9.534 7.718q-1.35 0-2.255-.526-.904-.543-1.332-1.432a4.6 4.6 0 0 1-.428-1.975q0-1.2.493-2.106a3.46 3.46 0 0 1 1.4-1.382q.889-.495 2.007-.494 1.744 0 2.584.97.855.956.856 2.7 0 .444-.05.92h-5.43q.18 1.005.708 1.45.542.443 1.497.443.79 0 1.3-.131a4 4 0 0 0 .938-.362l.542 1.267q-.411.263-1.119.46-.708.198-1.711.197zm1.596-4.558q.016-1.02-.444-1.432-.46-.428-1.316-.428-1.728 0-1.991 1.86z'/%3E%3Cpath d='M5.074 15.948a.484.657 0 0 0-.486.659v1.84a.484.657 0 0 0 .486.659h4.101a.484.657 0 0 0 .486-.659v-1.84a.484.657 0 0 0-.486-.659zm3.56 1.16H5.617v.838h3.017z' style='fill:%23fff;fill-rule:evenodd;stroke-width:1.03600001'/%3E%3Cg style='stroke-width:1.12603545'%3E%3Cpath d='M-9.408-1.416c-3.833-.025-7.056 2.912-7.08 6.615-.02 3.08 1.653 4.832 3.107 6.268.903.892 1.721 1.74 2.32 2.902l-.525-.004c-.543-.003-.992.304-1.24.639a1.87 1.87 0 0 0-.362 1.121l-.011 1.877c-.003.402.104.787.347 1.125.244.338.688.653 1.23.656l4.142.028c.542.003.99-.306 1.238-.641a1.87 1.87 0 0 0 .363-1.121l.012-1.875a1.87 1.87 0 0 0-.348-1.127c-.243-.338-.688-.653-1.23-.656l-.518-.004c.597-1.145 1.425-1.983 2.348-2.87 1.473-1.414 3.18-3.149 3.2-6.226-.016-3.59-2.923-6.684-6.993-6.707m-.006 1.1v.002c3.274.02 5.92 2.532 5.9 5.6-.017 2.706-1.39 4.026-2.863 5.44-1.034.994-2.118 2.033-2.814 3.633-.018.041-.052.055-.075.065q-.013.004-.02.01a.34.34 0 0 1-.226.084.34.34 0 0 1-.224-.086l-.092-.077c-.699-1.615-1.768-2.669-2.781-3.67-1.454-1.435-2.797-2.762-2.78-5.478.02-3.067 2.7-5.545 5.975-5.523m-.02 2.826c-1.62-.01-2.944 1.315-2.955 2.96-.01 1.646 1.295 2.988 2.916 2.999h.002c1.621.01 2.943-1.316 2.953-2.961.011-1.646-1.294-2.988-2.916-2.998m-.005 1.1c1.017.006 1.829.83 1.822 1.89s-.83 1.874-1.848 1.867c-1.018-.006-1.829-.83-1.822-1.89s.83-1.874 1.848-1.868m-2.155 11.857 4.14.025c.271.002.49.305.487.676l-.013 1.875c-.003.37-.224.67-.495.668l-4.14-.025c-.27-.002-.487-.306-.485-.676l.012-1.875c.003-.37.224-.67.494-.668' style='color:%23000;font-style:normal;font-variant:normal;font-weight:400;font-stretch:normal;font-size:medium;line-height:normal;font-family:sans-serif;font-variant-ligatures:normal;font-variant-position:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-alternates:normal;font-feature-settings:normal;text-indent:0;text-align:start;text-decoration:none;text-decoration-line:none;text-decoration-style:solid;text-decoration-color:%23000;letter-spacing:normal;word-spacing:normal;text-transform:none;writing-mode:lr-tb;direction:ltr;text-orientation:mixed;dominant-baseline:auto;baseline-shift:baseline;text-anchor:start;white-space:normal;shape-padding:0;clip-rule:evenodd;display:inline;overflow:visible;visibility:visible;opacity:1;isolation:auto;mix-blend-mode:normal;color-interpolation:sRGB;color-interpolation-filters:linearRGB;solid-color:%23000;solid-opacity:1;vector-effect:none;fill:%23000;fill-opacity:.4;fill-rule:evenodd;stroke:none;stroke-width:2.47727823;stroke-linecap:butt;stroke-linejoin:miter;stroke-miterlimit:4;stroke-dasharray:none;stroke-dashoffset:0;stroke-opacity:1;color-rendering:auto;image-rendering:auto;shape-rendering:auto;text-rendering:auto' transform='translate(15.553 2.85)scale(.88807)'/%3E%3Cpath d='M-9.415-.316C-12.69-.338-15.37 2.14-15.39 5.207c-.017 2.716 1.326 4.041 2.78 5.477 1.013 1 2.081 2.055 2.78 3.67l.092.076a.34.34 0 0 0 .225.086.34.34 0 0 0 .227-.083l.019-.01c.022-.009.057-.024.074-.064.697-1.6 1.78-2.64 2.814-3.634 1.473-1.414 2.847-2.733 2.864-5.44.02-3.067-2.627-5.58-5.901-5.601m-.057 8.784c1.621.011 2.944-1.315 2.955-2.96.01-1.646-1.295-2.988-2.916-2.999-1.622-.01-2.945 1.315-2.955 2.96s1.295 2.989 2.916 3' style='clip-rule:evenodd;fill:%23e1e3e9;fill-opacity:1;fill-rule:evenodd;stroke:none;stroke-width:2.47727823;stroke-miterlimit:4;stroke-dasharray:none;stroke-opacity:.4' transform='translate(15.553 2.85)scale(.88807)'/%3E%3Cpath d='M-11.594 15.465c-.27-.002-.492.297-.494.668l-.012 1.876c-.003.371.214.673.485.675l4.14.027c.271.002.492-.298.495-.668l.012-1.877c.003-.37-.215-.672-.485-.674z' style='clip-rule:evenodd;fill:%23fff;fill-opacity:1;fill-rule:evenodd;stroke:none;stroke-width:2.47727823;stroke-miterlimit:4;stroke-dasharray:none;stroke-opacity:.4' transform='translate(15.553 2.85)scale(.88807)'/%3E%3C/g%3E%3C/svg%3E\");\n  background-repeat: no-repeat;\n  cursor: pointer;\n  display: block;\n  height: 23px;\n  margin: 0 0 -4px -4px;\n  overflow: hidden;\n  width: 88px;\n}\na.maplibregl-ctrl-logo.maplibregl-compact {\n  width: 14px;\n}\n@media (forced-colors: active) {\n  a.maplibregl-ctrl-logo {\n    background-color: transparent;\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='23' fill='none'%3E%3Cpath fill='%23000' fill-opacity='.4' fill-rule='evenodd' d='M17.408 16.796h-1.827l2.501-12.095h.198l3.324 6.533.988 2.19.988-2.19 3.258-6.533h.181l2.6 12.095h-1.81l-1.218-5.644-.362-1.71-.658 1.71-2.929 5.644h-.098l-2.914-5.644-.757-1.71-.345 1.71zm1.958-3.42-.726 3.663a1.255 1.255 0 0 1-1.232 1.011h-1.827a1.255 1.255 0 0 1-1.229-1.509l2.501-12.095a1.255 1.255 0 0 1 1.23-1.001h.197a1.25 1.25 0 0 1 1.12.685l3.19 6.273 3.125-6.263a1.25 1.25 0 0 1 1.123-.695h.181a1.255 1.255 0 0 1 1.227.991l1.443 6.71a5 5 0 0 1 .314-.787l.009-.016a4.6 4.6 0 0 1 1.777-1.887c.782-.46 1.668-.667 2.611-.667a4.6 4.6 0 0 1 1.7.32l.306.134c.21-.16.474-.256.759-.256h1.694a1.255 1.255 0 0 1 1.212.925 1.255 1.255 0 0 1 1.212-.925h1.711c.284 0 .545.094.755.252.613-.3 1.312-.45 2.075-.45 1.356 0 2.557.445 3.482 1.4q.47.48.763 1.064V4.701a1.255 1.255 0 0 1 1.255-1.255h1.86A1.255 1.255 0 0 1 54.44 4.7v9.194h2.217c.19 0 .37.043.532.118v-4.77c0-.356.147-.678.385-.906a2.42 2.42 0 0 1-.682-1.71c0-.665.267-1.253.735-1.7a2.45 2.45 0 0 1 1.722-.674 2.43 2.43 0 0 1 1.705.675q.318.302.504.683V4.7a1.255 1.255 0 0 1 1.255-1.255h1.744A1.255 1.255 0 0 1 65.812 4.7v3.335a4.8 4.8 0 0 1 1.526-.246c.938 0 1.817.214 2.59.69a4.47 4.47 0 0 1 1.67 1.743v-.98a1.255 1.255 0 0 1 1.256-1.256h1.777c.233 0 .451.064.639.174a3.4 3.4 0 0 1 1.567-.372c.346 0 .861.02 1.285.232a1.25 1.25 0 0 1 .689 1.004 4.7 4.7 0 0 1 .853-.588c.795-.44 1.675-.647 2.61-.647 1.385 0 2.65.39 3.525 1.396.836.938 1.168 2.173 1.168 3.528q-.001.515-.056 1.051a1.255 1.255 0 0 1-.947 1.09l.408.952a1.255 1.255 0 0 1-.477 1.552c-.418.268-.92.463-1.458.612-.613.171-1.304.244-2.049.244-1.06 0-2.043-.207-2.886-.698l-.015-.008c-.798-.48-1.419-1.135-1.818-1.963l-.004-.008a5.8 5.8 0 0 1-.548-2.512q0-.429.053-.843a1.3 1.3 0 0 1-.333-.086l-.166-.004c-.223 0-.426.062-.643.228-.03.024-.142.139-.142.59v3.883a1.255 1.255 0 0 1-1.256 1.256h-1.777a1.255 1.255 0 0 1-1.256-1.256V15.69l-.032.057a4.8 4.8 0 0 1-1.86 1.833 5.04 5.04 0 0 1-2.484.634 4.5 4.5 0 0 1-1.935-.424 1.25 1.25 0 0 1-.764.258h-1.71a1.255 1.255 0 0 1-1.256-1.255V7.687a2.4 2.4 0 0 1-.428.625c.253.23.412.561.412.93v7.553a1.255 1.255 0 0 1-1.256 1.255h-1.843a1.25 1.25 0 0 1-.894-.373c-.228.23-.544.373-.894.373H51.32a1.255 1.255 0 0 1-1.256-1.255v-1.251l-.061.117a4.7 4.7 0 0 1-1.782 1.884 4.77 4.77 0 0 1-2.485.67 5.6 5.6 0 0 1-1.485-.188l.009 2.764a1.255 1.255 0 0 1-1.255 1.259h-1.729a1.255 1.255 0 0 1-1.255-1.255v-3.537a1.255 1.255 0 0 1-1.167.793h-1.679a1.25 1.25 0 0 1-.77-.263 4.5 4.5 0 0 1-1.945.429c-.885 0-1.724-.21-2.495-.632l-.017-.01a5 5 0 0 1-1.081-.836 1.255 1.255 0 0 1-1.254 1.312h-1.81a1.255 1.255 0 0 1-1.228-.99l-.782-3.625-2.044 3.939a1.25 1.25 0 0 1-1.115.676h-.098a1.25 1.25 0 0 1-1.116-.68l-2.061-3.994zM35.92 16.63l.207-.114.223-.15q.493-.356.735-.785l.061-.118.033 1.332h1.678V9.242h-1.694l-.033 1.267q-.133-.329-.526-.658l-.032-.028a3.2 3.2 0 0 0-.668-.428l-.27-.12a3.3 3.3 0 0 0-1.235-.23q-1.136-.001-1.974.493a3.36 3.36 0 0 0-1.3 1.382q-.445.89-.444 2.074 0 1.2.51 2.107a3.8 3.8 0 0 0 1.382 1.381 3.9 3.9 0 0 0 1.893.477q.795 0 1.455-.33zm-2.789-5.38q-.576.675-.575 1.762 0 1.102.559 1.794.576.675 1.645.675a2.25 2.25 0 0 0 .934-.19 2.2 2.2 0 0 0 .468-.29l.178-.161a2.2 2.2 0 0 0 .397-.561q.244-.5.244-1.15v-.115q0-.708-.296-1.267l-.043-.077a2.2 2.2 0 0 0-.633-.709l-.13-.086-.047-.028a2.1 2.1 0 0 0-1.073-.285q-1.052 0-1.629.692zm2.316 2.706c.163-.17.28-.407.28-.83v-.114c0-.292-.06-.508-.15-.68a.96.96 0 0 0-.353-.389.85.85 0 0 0-.464-.127c-.4 0-.56.114-.664.239l-.01.012c-.148.174-.275.45-.275.945 0 .506.122.801.27.99.097.11.266.224.68.224.303 0 .504-.09.687-.269zm7.545 1.705a2.6 2.6 0 0 0 .331.423q.319.33.755.548l.173.074q.65.255 1.49.255 1.02 0 1.844-.493a3.45 3.45 0 0 0 1.316-1.4q.493-.904.493-2.089 0-1.909-.988-2.913-.988-1.02-2.584-1.02-.898 0-1.575.347a3 3 0 0 0-.415.262l-.199.166a3.4 3.4 0 0 0-.64.82V9.242h-1.712v11.553h1.729l-.017-5.134zm.53-1.138q.206.29.48.5l.155.11.053.034q.51.296 1.119.297 1.07 0 1.645-.675.577-.69.576-1.762 0-1.119-.576-1.777-.558-.675-1.645-.675-.435 0-.835.16a2 2 0 0 0-.284.136 2 2 0 0 0-.363.254 2.2 2.2 0 0 0-.46.569l-.082.162a2.6 2.6 0 0 0-.213 1.072v.115q0 .707.296 1.267l.135.211zm.964-.818a1.1 1.1 0 0 0 .367.385.94.94 0 0 0 .476.118c.423 0 .59-.117.687-.23.159-.194.28-.478.28-.95 0-.53-.133-.8-.266-.952l-.021-.025c-.078-.094-.231-.221-.68-.221a1 1 0 0 0-.503.135l-.012.007a.86.86 0 0 0-.335.343c-.073.133-.132.324-.132.614v.115a1.4 1.4 0 0 0 .14.66zm15.7-6.222q.347-.346.346-.856a1.05 1.05 0 0 0-.345-.79 1.18 1.18 0 0 0-.84-.329q-.51 0-.855.33a1.05 1.05 0 0 0-.346.79q0 .51.346.855.345.346.856.346.51 0 .839-.346zm4.337 9.314.033-1.332q.191.403.59.747l.098.081a4 4 0 0 0 .316.224l.223.122a3.2 3.2 0 0 0 1.44.322 3.8 3.8 0 0 0 1.875-.477 3.5 3.5 0 0 0 1.382-1.366q.527-.89.526-2.09 0-1.184-.444-2.073a3.24 3.24 0 0 0-1.283-1.399q-.823-.51-1.942-.51a3.5 3.5 0 0 0-1.527.344l-.086.043-.165.09a3 3 0 0 0-.33.214q-.432.315-.656.707a2 2 0 0 0-.099.198l.082-1.283V4.701h-1.744v12.095zm.473-2.509a2.5 2.5 0 0 0 .566.7q.117.098.245.18l.144.08a2.1 2.1 0 0 0 .975.232q1.07 0 1.645-.675.576-.69.576-1.778 0-1.102-.576-1.777-.56-.691-1.645-.692a2.2 2.2 0 0 0-1.015.235q-.22.113-.415.282l-.15.142a2.1 2.1 0 0 0-.42.594q-.223.479-.223 1.1v.115q0 .705.293 1.26zm2.616-.293c.157-.191.28-.479.28-.967 0-.51-.13-.79-.276-.961l-.021-.026c-.082-.1-.232-.225-.67-.225a.87.87 0 0 0-.681.279l-.012.011c-.154.155-.274.38-.274.807v.115c0 .285.057.499.144.669a1.1 1.1 0 0 0 .367.405c.137.082.28.123.455.123.423 0 .59-.118.686-.23zm8.266-3.013q.345-.13.724-.14l.069-.002q.493 0 .642.099l.247-1.794q-.196-.099-.717-.099a2.3 2.3 0 0 0-.545.063 2 2 0 0 0-.411.148 2.2 2.2 0 0 0-.4.249 2.5 2.5 0 0 0-.485.499 2.7 2.7 0 0 0-.32.581l-.05.137v-1.48h-1.778v7.553h1.777v-3.884q0-.546.159-.943a1.5 1.5 0 0 1 .466-.636 2.5 2.5 0 0 1 .399-.253 2 2 0 0 1 .224-.099zm9.784 2.656.05-.922q0-1.743-.856-2.698-.838-.97-2.584-.97-1.119-.001-2.007.493a3.46 3.46 0 0 0-1.4 1.382q-.493.906-.493 2.106 0 1.07.428 1.975.428.89 1.332 1.432.906.526 2.255.526.973 0 1.668-.185l.044-.012.135-.04q.613-.184.984-.421l-.542-1.267q-.3.162-.642.274l-.297.087q-.51.131-1.3.131-.954 0-1.497-.444a1.6 1.6 0 0 1-.192-.193q-.366-.44-.512-1.234l-.004-.021zm-5.427-1.256-.003.022h3.752v-.138q-.011-.727-.288-1.118a1 1 0 0 0-.156-.176q-.46-.428-1.316-.428-.986 0-1.494.604-.379.45-.494 1.234zm-27.053 2.77V4.7h-1.86v12.095h5.333V15.15zm7.103-5.908v7.553h-1.843V9.242h1.843z'/%3E%3Cpath fill='%23fff' d='m19.63 11.151-.757-1.71-.345 1.71-1.12 5.644h-1.827L18.083 4.7h.197l3.325 6.533.988 2.19.988-2.19L26.839 4.7h.181l2.6 12.095h-1.81l-1.218-5.644-.362-1.71-.658 1.71-2.93 5.644h-.098l-2.913-5.644zm14.836 5.81q-1.02 0-1.893-.478a3.8 3.8 0 0 1-1.381-1.382q-.51-.906-.51-2.106 0-1.185.444-2.074a3.36 3.36 0 0 1 1.3-1.382q.839-.494 1.974-.494a3.3 3.3 0 0 1 1.234.231 3.3 3.3 0 0 1 .97.575q.396.33.527.659l.033-1.267h1.694v7.553H37.18l-.033-1.332q-.279.593-1.02 1.053a3.17 3.17 0 0 1-1.662.444zm.296-1.482q.938 0 1.58-.642.642-.66.642-1.711v-.115q0-.708-.296-1.267a2.2 2.2 0 0 0-.807-.872 2.1 2.1 0 0 0-1.119-.313q-1.053 0-1.629.692-.575.675-.575 1.76 0 1.103.559 1.795.577.675 1.645.675zm6.521-6.237h1.711v1.4q.906-1.597 2.83-1.597 1.596 0 2.584 1.02.988 1.005.988 2.914 0 1.185-.493 2.09a3.46 3.46 0 0 1-1.316 1.399 3.5 3.5 0 0 1-1.844.493q-.954 0-1.662-.329a2.67 2.67 0 0 1-1.086-.97l.017 5.134h-1.728zm4.048 6.22q1.07 0 1.645-.674.577-.69.576-1.762 0-1.119-.576-1.777-.558-.675-1.645-.675-.592 0-1.12.296-.51.28-.822.823-.296.527-.296 1.234v.115q0 .708.296 1.267.313.543.823.855.51.296 1.119.297z'/%3E%3Cpath fill='%23e1e3e9' d='M51.325 4.7h1.86v10.45h3.473v1.646h-5.333zm7.12 4.542h1.843v7.553h-1.843zm.905-1.415a1.16 1.16 0 0 1-.856-.346 1.17 1.17 0 0 1-.346-.856 1.05 1.05 0 0 1 .346-.79q.346-.329.856-.329.494 0 .839.33a1.05 1.05 0 0 1 .345.79 1.16 1.16 0 0 1-.345.855q-.33.346-.84.346zm7.875 9.133a3.17 3.17 0 0 1-1.662-.444q-.723-.46-1.004-1.053l-.033 1.332h-1.71V4.701h1.743v4.657l-.082 1.283q.279-.658 1.086-1.119a3.5 3.5 0 0 1 1.778-.477q1.119 0 1.942.51a3.24 3.24 0 0 1 1.283 1.4q.445.888.444 2.072 0 1.201-.526 2.09a3.5 3.5 0 0 1-1.382 1.366 3.8 3.8 0 0 1-1.876.477zm-.296-1.481q1.069 0 1.645-.675.577-.69.577-1.778 0-1.102-.577-1.776-.56-.691-1.645-.692a2.12 2.12 0 0 0-1.58.659q-.642.641-.642 1.694v.115q0 .71.296 1.267a2.4 2.4 0 0 0 .807.872 2.1 2.1 0 0 0 1.119.313zm5.927-6.237h1.777v1.481q.263-.757.856-1.217a2.14 2.14 0 0 1 1.349-.46q.527 0 .724.098l-.247 1.794q-.149-.099-.642-.099-.774 0-1.416.494-.626.493-.626 1.58v3.883h-1.777V9.242zm9.534 7.718q-1.35 0-2.255-.526-.904-.543-1.332-1.432a4.6 4.6 0 0 1-.428-1.975q0-1.2.493-2.106a3.46 3.46 0 0 1 1.4-1.382q.889-.495 2.007-.494 1.744 0 2.584.97.855.956.856 2.7 0 .444-.05.92h-5.43q.18 1.005.708 1.45.542.443 1.497.443.79 0 1.3-.131a4 4 0 0 0 .938-.362l.542 1.267q-.411.263-1.119.46-.708.198-1.711.197zm1.596-4.558q.016-1.02-.444-1.432-.46-.428-1.316-.428-1.728 0-1.991 1.86z'/%3E%3Cpath d='M5.074 15.948a.484.657 0 0 0-.486.659v1.84a.484.657 0 0 0 .486.659h4.101a.484.657 0 0 0 .486-.659v-1.84a.484.657 0 0 0-.486-.659zm3.56 1.16H5.617v.838h3.017z' style='fill:%23fff;fill-rule:evenodd;stroke-width:1.03600001'/%3E%3Cg style='stroke-width:1.12603545'%3E%3Cpath d='M-9.408-1.416c-3.833-.025-7.056 2.912-7.08 6.615-.02 3.08 1.653 4.832 3.107 6.268.903.892 1.721 1.74 2.32 2.902l-.525-.004c-.543-.003-.992.304-1.24.639a1.87 1.87 0 0 0-.362 1.121l-.011 1.877c-.003.402.104.787.347 1.125.244.338.688.653 1.23.656l4.142.028c.542.003.99-.306 1.238-.641a1.87 1.87 0 0 0 .363-1.121l.012-1.875a1.87 1.87 0 0 0-.348-1.127c-.243-.338-.688-.653-1.23-.656l-.518-.004c.597-1.145 1.425-1.983 2.348-2.87 1.473-1.414 3.18-3.149 3.2-6.226-.016-3.59-2.923-6.684-6.993-6.707m-.006 1.1v.002c3.274.02 5.92 2.532 5.9 5.6-.017 2.706-1.39 4.026-2.863 5.44-1.034.994-2.118 2.033-2.814 3.633-.018.041-.052.055-.075.065q-.013.004-.02.01a.34.34 0 0 1-.226.084.34.34 0 0 1-.224-.086l-.092-.077c-.699-1.615-1.768-2.669-2.781-3.67-1.454-1.435-2.797-2.762-2.78-5.478.02-3.067 2.7-5.545 5.975-5.523m-.02 2.826c-1.62-.01-2.944 1.315-2.955 2.96-.01 1.646 1.295 2.988 2.916 2.999h.002c1.621.01 2.943-1.316 2.953-2.961.011-1.646-1.294-2.988-2.916-2.998m-.005 1.1c1.017.006 1.829.83 1.822 1.89s-.83 1.874-1.848 1.867c-1.018-.006-1.829-.83-1.822-1.89s.83-1.874 1.848-1.868m-2.155 11.857 4.14.025c.271.002.49.305.487.676l-.013 1.875c-.003.37-.224.67-.495.668l-4.14-.025c-.27-.002-.487-.306-.485-.676l.012-1.875c.003-.37.224-.67.494-.668' style='color:%23000;font-style:normal;font-variant:normal;font-weight:400;font-stretch:normal;font-size:medium;line-height:normal;font-family:sans-serif;font-variant-ligatures:normal;font-variant-position:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-alternates:normal;font-feature-settings:normal;text-indent:0;text-align:start;text-decoration:none;text-decoration-line:none;text-decoration-style:solid;text-decoration-color:%23000;letter-spacing:normal;word-spacing:normal;text-transform:none;writing-mode:lr-tb;direction:ltr;text-orientation:mixed;dominant-baseline:auto;baseline-shift:baseline;text-anchor:start;white-space:normal;shape-padding:0;clip-rule:evenodd;display:inline;overflow:visible;visibility:visible;opacity:1;isolation:auto;mix-blend-mode:normal;color-interpolation:sRGB;color-interpolation-filters:linearRGB;solid-color:%23000;solid-opacity:1;vector-effect:none;fill:%23000;fill-opacity:.4;fill-rule:evenodd;stroke:none;stroke-width:2.47727823;stroke-linecap:butt;stroke-linejoin:miter;stroke-miterlimit:4;stroke-dasharray:none;stroke-dashoffset:0;stroke-opacity:1;color-rendering:auto;image-rendering:auto;shape-rendering:auto;text-rendering:auto' transform='translate(15.553 2.85)scale(.88807)'/%3E%3Cpath d='M-9.415-.316C-12.69-.338-15.37 2.14-15.39 5.207c-.017 2.716 1.326 4.041 2.78 5.477 1.013 1 2.081 2.055 2.78 3.67l.092.076a.34.34 0 0 0 .225.086.34.34 0 0 0 .227-.083l.019-.01c.022-.009.057-.024.074-.064.697-1.6 1.78-2.64 2.814-3.634 1.473-1.414 2.847-2.733 2.864-5.44.02-3.067-2.627-5.58-5.901-5.601m-.057 8.784c1.621.011 2.944-1.315 2.955-2.96.01-1.646-1.295-2.988-2.916-2.999-1.622-.01-2.945 1.315-2.955 2.96s1.295 2.989 2.916 3' style='clip-rule:evenodd;fill:%23e1e3e9;fill-opacity:1;fill-rule:evenodd;stroke:none;stroke-width:2.47727823;stroke-miterlimit:4;stroke-dasharray:none;stroke-opacity:.4' transform='translate(15.553 2.85)scale(.88807)'/%3E%3Cpath d='M-11.594 15.465c-.27-.002-.492.297-.494.668l-.012 1.876c-.003.371.214.673.485.675l4.14.027c.271.002.492-.298.495-.668l.012-1.877c.003-.37-.215-.672-.485-.674z' style='clip-rule:evenodd;fill:%23fff;fill-opacity:1;fill-rule:evenodd;stroke:none;stroke-width:2.47727823;stroke-miterlimit:4;stroke-dasharray:none;stroke-opacity:.4' transform='translate(15.553 2.85)scale(.88807)'/%3E%3C/g%3E%3C/svg%3E\");\n  }\n}\n@media (forced-colors: active) and (prefers-color-scheme: light) {\n  a.maplibregl-ctrl-logo {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='23' fill='none'%3E%3Cpath fill='%23000' fill-opacity='.4' fill-rule='evenodd' d='M17.408 16.796h-1.827l2.501-12.095h.198l3.324 6.533.988 2.19.988-2.19 3.258-6.533h.181l2.6 12.095h-1.81l-1.218-5.644-.362-1.71-.658 1.71-2.929 5.644h-.098l-2.914-5.644-.757-1.71-.345 1.71zm1.958-3.42-.726 3.663a1.255 1.255 0 0 1-1.232 1.011h-1.827a1.255 1.255 0 0 1-1.229-1.509l2.501-12.095a1.255 1.255 0 0 1 1.23-1.001h.197a1.25 1.25 0 0 1 1.12.685l3.19 6.273 3.125-6.263a1.25 1.25 0 0 1 1.123-.695h.181a1.255 1.255 0 0 1 1.227.991l1.443 6.71a5 5 0 0 1 .314-.787l.009-.016a4.6 4.6 0 0 1 1.777-1.887c.782-.46 1.668-.667 2.611-.667a4.6 4.6 0 0 1 1.7.32l.306.134c.21-.16.474-.256.759-.256h1.694a1.255 1.255 0 0 1 1.212.925 1.255 1.255 0 0 1 1.212-.925h1.711c.284 0 .545.094.755.252.613-.3 1.312-.45 2.075-.45 1.356 0 2.557.445 3.482 1.4q.47.48.763 1.064V4.701a1.255 1.255 0 0 1 1.255-1.255h1.86A1.255 1.255 0 0 1 54.44 4.7v9.194h2.217c.19 0 .37.043.532.118v-4.77c0-.356.147-.678.385-.906a2.42 2.42 0 0 1-.682-1.71c0-.665.267-1.253.735-1.7a2.45 2.45 0 0 1 1.722-.674 2.43 2.43 0 0 1 1.705.675q.318.302.504.683V4.7a1.255 1.255 0 0 1 1.255-1.255h1.744A1.255 1.255 0 0 1 65.812 4.7v3.335a4.8 4.8 0 0 1 1.526-.246c.938 0 1.817.214 2.59.69a4.47 4.47 0 0 1 1.67 1.743v-.98a1.255 1.255 0 0 1 1.256-1.256h1.777c.233 0 .451.064.639.174a3.4 3.4 0 0 1 1.567-.372c.346 0 .861.02 1.285.232a1.25 1.25 0 0 1 .689 1.004 4.7 4.7 0 0 1 .853-.588c.795-.44 1.675-.647 2.61-.647 1.385 0 2.65.39 3.525 1.396.836.938 1.168 2.173 1.168 3.528q-.001.515-.056 1.051a1.255 1.255 0 0 1-.947 1.09l.408.952a1.255 1.255 0 0 1-.477 1.552c-.418.268-.92.463-1.458.612-.613.171-1.304.244-2.049.244-1.06 0-2.043-.207-2.886-.698l-.015-.008c-.798-.48-1.419-1.135-1.818-1.963l-.004-.008a5.8 5.8 0 0 1-.548-2.512q0-.429.053-.843a1.3 1.3 0 0 1-.333-.086l-.166-.004c-.223 0-.426.062-.643.228-.03.024-.142.139-.142.59v3.883a1.255 1.255 0 0 1-1.256 1.256h-1.777a1.255 1.255 0 0 1-1.256-1.256V15.69l-.032.057a4.8 4.8 0 0 1-1.86 1.833 5.04 5.04 0 0 1-2.484.634 4.5 4.5 0 0 1-1.935-.424 1.25 1.25 0 0 1-.764.258h-1.71a1.255 1.255 0 0 1-1.256-1.255V7.687a2.4 2.4 0 0 1-.428.625c.253.23.412.561.412.93v7.553a1.255 1.255 0 0 1-1.256 1.255h-1.843a1.25 1.25 0 0 1-.894-.373c-.228.23-.544.373-.894.373H51.32a1.255 1.255 0 0 1-1.256-1.255v-1.251l-.061.117a4.7 4.7 0 0 1-1.782 1.884 4.77 4.77 0 0 1-2.485.67 5.6 5.6 0 0 1-1.485-.188l.009 2.764a1.255 1.255 0 0 1-1.255 1.259h-1.729a1.255 1.255 0 0 1-1.255-1.255v-3.537a1.255 1.255 0 0 1-1.167.793h-1.679a1.25 1.25 0 0 1-.77-.263 4.5 4.5 0 0 1-1.945.429c-.885 0-1.724-.21-2.495-.632l-.017-.01a5 5 0 0 1-1.081-.836 1.255 1.255 0 0 1-1.254 1.312h-1.81a1.255 1.255 0 0 1-1.228-.99l-.782-3.625-2.044 3.939a1.25 1.25 0 0 1-1.115.676h-.098a1.25 1.25 0 0 1-1.116-.68l-2.061-3.994zM35.92 16.63l.207-.114.223-.15q.493-.356.735-.785l.061-.118.033 1.332h1.678V9.242h-1.694l-.033 1.267q-.133-.329-.526-.658l-.032-.028a3.2 3.2 0 0 0-.668-.428l-.27-.12a3.3 3.3 0 0 0-1.235-.23q-1.136-.001-1.974.493a3.36 3.36 0 0 0-1.3 1.382q-.445.89-.444 2.074 0 1.2.51 2.107a3.8 3.8 0 0 0 1.382 1.381 3.9 3.9 0 0 0 1.893.477q.795 0 1.455-.33zm-2.789-5.38q-.576.675-.575 1.762 0 1.102.559 1.794.576.675 1.645.675a2.25 2.25 0 0 0 .934-.19 2.2 2.2 0 0 0 .468-.29l.178-.161a2.2 2.2 0 0 0 .397-.561q.244-.5.244-1.15v-.115q0-.708-.296-1.267l-.043-.077a2.2 2.2 0 0 0-.633-.709l-.13-.086-.047-.028a2.1 2.1 0 0 0-1.073-.285q-1.052 0-1.629.692zm2.316 2.706c.163-.17.28-.407.28-.83v-.114c0-.292-.06-.508-.15-.68a.96.96 0 0 0-.353-.389.85.85 0 0 0-.464-.127c-.4 0-.56.114-.664.239l-.01.012c-.148.174-.275.45-.275.945 0 .506.122.801.27.99.097.11.266.224.68.224.303 0 .504-.09.687-.269zm7.545 1.705a2.6 2.6 0 0 0 .331.423q.319.33.755.548l.173.074q.65.255 1.49.255 1.02 0 1.844-.493a3.45 3.45 0 0 0 1.316-1.4q.493-.904.493-2.089 0-1.909-.988-2.913-.988-1.02-2.584-1.02-.898 0-1.575.347a3 3 0 0 0-.415.262l-.199.166a3.4 3.4 0 0 0-.64.82V9.242h-1.712v11.553h1.729l-.017-5.134zm.53-1.138q.206.29.48.5l.155.11.053.034q.51.296 1.119.297 1.07 0 1.645-.675.577-.69.576-1.762 0-1.119-.576-1.777-.558-.675-1.645-.675-.435 0-.835.16a2 2 0 0 0-.284.136 2 2 0 0 0-.363.254 2.2 2.2 0 0 0-.46.569l-.082.162a2.6 2.6 0 0 0-.213 1.072v.115q0 .707.296 1.267l.135.211zm.964-.818a1.1 1.1 0 0 0 .367.385.94.94 0 0 0 .476.118c.423 0 .59-.117.687-.23.159-.194.28-.478.28-.95 0-.53-.133-.8-.266-.952l-.021-.025c-.078-.094-.231-.221-.68-.221a1 1 0 0 0-.503.135l-.012.007a.86.86 0 0 0-.335.343c-.073.133-.132.324-.132.614v.115a1.4 1.4 0 0 0 .14.66zm15.7-6.222q.347-.346.346-.856a1.05 1.05 0 0 0-.345-.79 1.18 1.18 0 0 0-.84-.329q-.51 0-.855.33a1.05 1.05 0 0 0-.346.79q0 .51.346.855.345.346.856.346.51 0 .839-.346zm4.337 9.314.033-1.332q.191.403.59.747l.098.081a4 4 0 0 0 .316.224l.223.122a3.2 3.2 0 0 0 1.44.322 3.8 3.8 0 0 0 1.875-.477 3.5 3.5 0 0 0 1.382-1.366q.527-.89.526-2.09 0-1.184-.444-2.073a3.24 3.24 0 0 0-1.283-1.399q-.823-.51-1.942-.51a3.5 3.5 0 0 0-1.527.344l-.086.043-.165.09a3 3 0 0 0-.33.214q-.432.315-.656.707a2 2 0 0 0-.099.198l.082-1.283V4.701h-1.744v12.095zm.473-2.509a2.5 2.5 0 0 0 .566.7q.117.098.245.18l.144.08a2.1 2.1 0 0 0 .975.232q1.07 0 1.645-.675.576-.69.576-1.778 0-1.102-.576-1.777-.56-.691-1.645-.692a2.2 2.2 0 0 0-1.015.235q-.22.113-.415.282l-.15.142a2.1 2.1 0 0 0-.42.594q-.223.479-.223 1.1v.115q0 .705.293 1.26zm2.616-.293c.157-.191.28-.479.28-.967 0-.51-.13-.79-.276-.961l-.021-.026c-.082-.1-.232-.225-.67-.225a.87.87 0 0 0-.681.279l-.012.011c-.154.155-.274.38-.274.807v.115c0 .285.057.499.144.669a1.1 1.1 0 0 0 .367.405c.137.082.28.123.455.123.423 0 .59-.118.686-.23zm8.266-3.013q.345-.13.724-.14l.069-.002q.493 0 .642.099l.247-1.794q-.196-.099-.717-.099a2.3 2.3 0 0 0-.545.063 2 2 0 0 0-.411.148 2.2 2.2 0 0 0-.4.249 2.5 2.5 0 0 0-.485.499 2.7 2.7 0 0 0-.32.581l-.05.137v-1.48h-1.778v7.553h1.777v-3.884q0-.546.159-.943a1.5 1.5 0 0 1 .466-.636 2.5 2.5 0 0 1 .399-.253 2 2 0 0 1 .224-.099zm9.784 2.656.05-.922q0-1.743-.856-2.698-.838-.97-2.584-.97-1.119-.001-2.007.493a3.46 3.46 0 0 0-1.4 1.382q-.493.906-.493 2.106 0 1.07.428 1.975.428.89 1.332 1.432.906.526 2.255.526.973 0 1.668-.185l.044-.012.135-.04q.613-.184.984-.421l-.542-1.267q-.3.162-.642.274l-.297.087q-.51.131-1.3.131-.954 0-1.497-.444a1.6 1.6 0 0 1-.192-.193q-.366-.44-.512-1.234l-.004-.021zm-5.427-1.256-.003.022h3.752v-.138q-.011-.727-.288-1.118a1 1 0 0 0-.156-.176q-.46-.428-1.316-.428-.986 0-1.494.604-.379.45-.494 1.234zm-27.053 2.77V4.7h-1.86v12.095h5.333V15.15zm7.103-5.908v7.553h-1.843V9.242h1.843z'/%3E%3Cpath fill='%23fff' d='m19.63 11.151-.757-1.71-.345 1.71-1.12 5.644h-1.827L18.083 4.7h.197l3.325 6.533.988 2.19.988-2.19L26.839 4.7h.181l2.6 12.095h-1.81l-1.218-5.644-.362-1.71-.658 1.71-2.93 5.644h-.098l-2.913-5.644zm14.836 5.81q-1.02 0-1.893-.478a3.8 3.8 0 0 1-1.381-1.382q-.51-.906-.51-2.106 0-1.185.444-2.074a3.36 3.36 0 0 1 1.3-1.382q.839-.494 1.974-.494a3.3 3.3 0 0 1 1.234.231 3.3 3.3 0 0 1 .97.575q.396.33.527.659l.033-1.267h1.694v7.553H37.18l-.033-1.332q-.279.593-1.02 1.053a3.17 3.17 0 0 1-1.662.444zm.296-1.482q.938 0 1.58-.642.642-.66.642-1.711v-.115q0-.708-.296-1.267a2.2 2.2 0 0 0-.807-.872 2.1 2.1 0 0 0-1.119-.313q-1.053 0-1.629.692-.575.675-.575 1.76 0 1.103.559 1.795.577.675 1.645.675zm6.521-6.237h1.711v1.4q.906-1.597 2.83-1.597 1.596 0 2.584 1.02.988 1.005.988 2.914 0 1.185-.493 2.09a3.46 3.46 0 0 1-1.316 1.399 3.5 3.5 0 0 1-1.844.493q-.954 0-1.662-.329a2.67 2.67 0 0 1-1.086-.97l.017 5.134h-1.728zm4.048 6.22q1.07 0 1.645-.674.577-.69.576-1.762 0-1.119-.576-1.777-.558-.675-1.645-.675-.592 0-1.12.296-.51.28-.822.823-.296.527-.296 1.234v.115q0 .708.296 1.267.313.543.823.855.51.296 1.119.297z'/%3E%3Cpath fill='%23e1e3e9' d='M51.325 4.7h1.86v10.45h3.473v1.646h-5.333zm7.12 4.542h1.843v7.553h-1.843zm.905-1.415a1.16 1.16 0 0 1-.856-.346 1.17 1.17 0 0 1-.346-.856 1.05 1.05 0 0 1 .346-.79q.346-.329.856-.329.494 0 .839.33a1.05 1.05 0 0 1 .345.79 1.16 1.16 0 0 1-.345.855q-.33.346-.84.346zm7.875 9.133a3.17 3.17 0 0 1-1.662-.444q-.723-.46-1.004-1.053l-.033 1.332h-1.71V4.701h1.743v4.657l-.082 1.283q.279-.658 1.086-1.119a3.5 3.5 0 0 1 1.778-.477q1.119 0 1.942.51a3.24 3.24 0 0 1 1.283 1.4q.445.888.444 2.072 0 1.201-.526 2.09a3.5 3.5 0 0 1-1.382 1.366 3.8 3.8 0 0 1-1.876.477zm-.296-1.481q1.069 0 1.645-.675.577-.69.577-1.778 0-1.102-.577-1.776-.56-.691-1.645-.692a2.12 2.12 0 0 0-1.58.659q-.642.641-.642 1.694v.115q0 .71.296 1.267a2.4 2.4 0 0 0 .807.872 2.1 2.1 0 0 0 1.119.313zm5.927-6.237h1.777v1.481q.263-.757.856-1.217a2.14 2.14 0 0 1 1.349-.46q.527 0 .724.098l-.247 1.794q-.149-.099-.642-.099-.774 0-1.416.494-.626.493-.626 1.58v3.883h-1.777V9.242zm9.534 7.718q-1.35 0-2.255-.526-.904-.543-1.332-1.432a4.6 4.6 0 0 1-.428-1.975q0-1.2.493-2.106a3.46 3.46 0 0 1 1.4-1.382q.889-.495 2.007-.494 1.744 0 2.584.97.855.956.856 2.7 0 .444-.05.92h-5.43q.18 1.005.708 1.45.542.443 1.497.443.79 0 1.3-.131a4 4 0 0 0 .938-.362l.542 1.267q-.411.263-1.119.46-.708.198-1.711.197zm1.596-4.558q.016-1.02-.444-1.432-.46-.428-1.316-.428-1.728 0-1.991 1.86z'/%3E%3Cpath d='M5.074 15.948a.484.657 0 0 0-.486.659v1.84a.484.657 0 0 0 .486.659h4.101a.484.657 0 0 0 .486-.659v-1.84a.484.657 0 0 0-.486-.659zm3.56 1.16H5.617v.838h3.017z' style='fill:%23fff;fill-rule:evenodd;stroke-width:1.03600001'/%3E%3Cg style='stroke-width:1.12603545'%3E%3Cpath d='M-9.408-1.416c-3.833-.025-7.056 2.912-7.08 6.615-.02 3.08 1.653 4.832 3.107 6.268.903.892 1.721 1.74 2.32 2.902l-.525-.004c-.543-.003-.992.304-1.24.639a1.87 1.87 0 0 0-.362 1.121l-.011 1.877c-.003.402.104.787.347 1.125.244.338.688.653 1.23.656l4.142.028c.542.003.99-.306 1.238-.641a1.87 1.87 0 0 0 .363-1.121l.012-1.875a1.87 1.87 0 0 0-.348-1.127c-.243-.338-.688-.653-1.23-.656l-.518-.004c.597-1.145 1.425-1.983 2.348-2.87 1.473-1.414 3.18-3.149 3.2-6.226-.016-3.59-2.923-6.684-6.993-6.707m-.006 1.1v.002c3.274.02 5.92 2.532 5.9 5.6-.017 2.706-1.39 4.026-2.863 5.44-1.034.994-2.118 2.033-2.814 3.633-.018.041-.052.055-.075.065q-.013.004-.02.01a.34.34 0 0 1-.226.084.34.34 0 0 1-.224-.086l-.092-.077c-.699-1.615-1.768-2.669-2.781-3.67-1.454-1.435-2.797-2.762-2.78-5.478.02-3.067 2.7-5.545 5.975-5.523m-.02 2.826c-1.62-.01-2.944 1.315-2.955 2.96-.01 1.646 1.295 2.988 2.916 2.999h.002c1.621.01 2.943-1.316 2.953-2.961.011-1.646-1.294-2.988-2.916-2.998m-.005 1.1c1.017.006 1.829.83 1.822 1.89s-.83 1.874-1.848 1.867c-1.018-.006-1.829-.83-1.822-1.89s.83-1.874 1.848-1.868m-2.155 11.857 4.14.025c.271.002.49.305.487.676l-.013 1.875c-.003.37-.224.67-.495.668l-4.14-.025c-.27-.002-.487-.306-.485-.676l.012-1.875c.003-.37.224-.67.494-.668' style='color:%23000;font-style:normal;font-variant:normal;font-weight:400;font-stretch:normal;font-size:medium;line-height:normal;font-family:sans-serif;font-variant-ligatures:normal;font-variant-position:normal;font-variant-caps:normal;font-variant-numeric:normal;font-variant-alternates:normal;font-feature-settings:normal;text-indent:0;text-align:start;text-decoration:none;text-decoration-line:none;text-decoration-style:solid;text-decoration-color:%23000;letter-spacing:normal;word-spacing:normal;text-transform:none;writing-mode:lr-tb;direction:ltr;text-orientation:mixed;dominant-baseline:auto;baseline-shift:baseline;text-anchor:start;white-space:normal;shape-padding:0;clip-rule:evenodd;display:inline;overflow:visible;visibility:visible;opacity:1;isolation:auto;mix-blend-mode:normal;color-interpolation:sRGB;color-interpolation-filters:linearRGB;solid-color:%23000;solid-opacity:1;vector-effect:none;fill:%23000;fill-opacity:.4;fill-rule:evenodd;stroke:none;stroke-width:2.47727823;stroke-linecap:butt;stroke-linejoin:miter;stroke-miterlimit:4;stroke-dasharray:none;stroke-dashoffset:0;stroke-opacity:1;color-rendering:auto;image-rendering:auto;shape-rendering:auto;text-rendering:auto' transform='translate(15.553 2.85)scale(.88807)'/%3E%3Cpath d='M-9.415-.316C-12.69-.338-15.37 2.14-15.39 5.207c-.017 2.716 1.326 4.041 2.78 5.477 1.013 1 2.081 2.055 2.78 3.67l.092.076a.34.34 0 0 0 .225.086.34.34 0 0 0 .227-.083l.019-.01c.022-.009.057-.024.074-.064.697-1.6 1.78-2.64 2.814-3.634 1.473-1.414 2.847-2.733 2.864-5.44.02-3.067-2.627-5.58-5.901-5.601m-.057 8.784c1.621.011 2.944-1.315 2.955-2.96.01-1.646-1.295-2.988-2.916-2.999-1.622-.01-2.945 1.315-2.955 2.96s1.295 2.989 2.916 3' style='clip-rule:evenodd;fill:%23e1e3e9;fill-opacity:1;fill-rule:evenodd;stroke:none;stroke-width:2.47727823;stroke-miterlimit:4;stroke-dasharray:none;stroke-opacity:.4' transform='translate(15.553 2.85)scale(.88807)'/%3E%3Cpath d='M-11.594 15.465c-.27-.002-.492.297-.494.668l-.012 1.876c-.003.371.214.673.485.675l4.14.027c.271.002.492-.298.495-.668l.012-1.877c.003-.37-.215-.672-.485-.674z' style='clip-rule:evenodd;fill:%23fff;fill-opacity:1;fill-rule:evenodd;stroke:none;stroke-width:2.47727823;stroke-miterlimit:4;stroke-dasharray:none;stroke-opacity:.4' transform='translate(15.553 2.85)scale(.88807)'/%3E%3C/g%3E%3C/svg%3E\");\n  }\n}\n.maplibregl-ctrl.maplibregl-ctrl-attrib {\n  background-color: hsla(0, 0%, 100%, .5);\n  margin: 0;\n  padding: 0 5px;\n}\n@media screen {\n  .maplibregl-ctrl-attrib.maplibregl-compact {\n    background-color: #fff;\n    border-radius: 12px;\n    box-sizing: content-box;\n    color: #000;\n    margin: 10px;\n    min-height: 20px;\n    padding: 2px 24px 2px 0;\n    position: relative;\n  }\n  .maplibregl-ctrl-attrib.maplibregl-compact-show {\n    padding: 2px 28px 2px 8px;\n    visibility: visible;\n  }\n  .maplibregl-ctrl-bottom-left > .maplibregl-ctrl-attrib.maplibregl-compact-show,\n  .maplibregl-ctrl-top-left > .maplibregl-ctrl-attrib.maplibregl-compact-show {\n    border-radius: 12px;\n    padding: 2px 8px 2px 28px;\n  }\n  .maplibregl-ctrl-attrib.maplibregl-compact .maplibregl-ctrl-attrib-inner {\n    display: none;\n  }\n  .maplibregl-ctrl-attrib-button {\n    background-color: hsla(0, 0%, 100%, .5);\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill-rule='evenodd' viewBox='0 0 20 20'%3E%3Cpath d='M4 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0m5-3a1 1 0 1 0 2 0 1 1 0 1 0-2 0m0 3a1 1 0 1 1 2 0v3a1 1 0 1 1-2 0'/%3E%3C/svg%3E\");\n    border: 0;\n    border-radius: 12px;\n    box-sizing: border-box;\n    cursor: pointer;\n    display: none;\n    height: 24px;\n    outline: none;\n    position: absolute;\n    right: 0;\n    top: 0;\n    width: 24px;\n  }\n  .maplibregl-ctrl-attrib summary.maplibregl-ctrl-attrib-button {\n    -webkit-appearance: none;\n    -moz-appearance: none;\n    appearance: none;\n    list-style: none;\n  }\n  .maplibregl-ctrl-attrib summary.maplibregl-ctrl-attrib-button::-webkit-details-marker {\n    display: none;\n  }\n  .maplibregl-ctrl-bottom-left .maplibregl-ctrl-attrib-button,\n  .maplibregl-ctrl-top-left .maplibregl-ctrl-attrib-button {\n    left: 0;\n  }\n  .maplibregl-ctrl-attrib.maplibregl-compact .maplibregl-ctrl-attrib-button,\n  .maplibregl-ctrl-attrib.maplibregl-compact-show .maplibregl-ctrl-attrib-inner {\n    display: block;\n  }\n  .maplibregl-ctrl-attrib.maplibregl-compact-show .maplibregl-ctrl-attrib-button {\n    background-color: rgba(0, 0, 0, .05);\n  }\n  .maplibregl-ctrl-bottom-right > .maplibregl-ctrl-attrib.maplibregl-compact:after {\n    bottom: 0;\n    right: 0;\n  }\n  .maplibregl-ctrl-top-right > .maplibregl-ctrl-attrib.maplibregl-compact:after {\n    right: 0;\n    top: 0;\n  }\n  .maplibregl-ctrl-top-left > .maplibregl-ctrl-attrib.maplibregl-compact:after {\n    left: 0;\n    top: 0;\n  }\n  .maplibregl-ctrl-bottom-left > .maplibregl-ctrl-attrib.maplibregl-compact:after {\n    bottom: 0;\n    left: 0;\n  }\n}\n@media screen and (forced-colors: active) {\n  .maplibregl-ctrl-attrib.maplibregl-compact:after {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill='%23fff' fill-rule='evenodd' viewBox='0 0 20 20'%3E%3Cpath d='M4 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0m5-3a1 1 0 1 0 2 0 1 1 0 1 0-2 0m0 3a1 1 0 1 1 2 0v3a1 1 0 1 1-2 0'/%3E%3C/svg%3E\");\n  }\n}\n@media screen and (forced-colors: active) and (prefers-color-scheme: light) {\n  .maplibregl-ctrl-attrib.maplibregl-compact:after {\n    background-image: url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill-rule='evenodd' viewBox='0 0 20 20'%3E%3Cpath d='M4 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0m5-3a1 1 0 1 0 2 0 1 1 0 1 0-2 0m0 3a1 1 0 1 1 2 0v3a1 1 0 1 1-2 0'/%3E%3C/svg%3E\");\n  }\n}\n.maplibregl-ctrl-attrib a {\n  color: rgba(0, 0, 0, .75);\n  text-decoration: none;\n}\n.maplibregl-ctrl-attrib a:hover {\n  color: inherit;\n  text-decoration: underline;\n}\n.maplibregl-attrib-empty {\n  display: none;\n}\n.maplibregl-ctrl-scale {\n  background-color: hsla(0, 0%, 100%, .75);\n  border: 2px solid #333;\n  border-top: #333;\n  box-sizing: border-box;\n  color: #333;\n  font-size: 10px;\n  padding: 0 5px;\n  white-space: nowrap;\n}\n.maplibregl-popup {\n  display: flex;\n  left: 0;\n  pointer-events: none;\n  position: absolute;\n  top: 0;\n  will-change: transform;\n}\n.maplibregl-popup-anchor-top,\n.maplibregl-popup-anchor-top-left,\n.maplibregl-popup-anchor-top-right {\n  flex-direction: column;\n}\n.maplibregl-popup-anchor-bottom,\n.maplibregl-popup-anchor-bottom-left,\n.maplibregl-popup-anchor-bottom-right {\n  flex-direction: column-reverse;\n}\n.maplibregl-popup-anchor-left {\n  flex-direction: row;\n}\n.maplibregl-popup-anchor-right {\n  flex-direction: row-reverse;\n}\n.maplibregl-popup-tip {\n  border: 10px solid transparent;\n  height: 0;\n  width: 0;\n  z-index: 1;\n}\n.maplibregl-popup-anchor-top .maplibregl-popup-tip {\n  align-self: center;\n  border-bottom-color: #fff;\n  border-top: none;\n}\n.maplibregl-popup-anchor-top-left .maplibregl-popup-tip {\n  align-self: flex-start;\n  border-bottom-color: #fff;\n  border-left: none;\n  border-top: none;\n}\n.maplibregl-popup-anchor-top-right .maplibregl-popup-tip {\n  align-self: flex-end;\n  border-bottom-color: #fff;\n  border-right: none;\n  border-top: none;\n}\n.maplibregl-popup-anchor-bottom .maplibregl-popup-tip {\n  align-self: center;\n  border-bottom: none;\n  border-top-color: #fff;\n}\n.maplibregl-popup-anchor-bottom-left .maplibregl-popup-tip {\n  align-self: flex-start;\n  border-bottom: none;\n  border-left: none;\n  border-top-color: #fff;\n}\n.maplibregl-popup-anchor-bottom-right .maplibregl-popup-tip {\n  align-self: flex-end;\n  border-bottom: none;\n  border-right: none;\n  border-top-color: #fff;\n}\n.maplibregl-popup-anchor-left .maplibregl-popup-tip {\n  align-self: center;\n  border-left: none;\n  border-right-color: #fff;\n}\n.maplibregl-popup-anchor-right .maplibregl-popup-tip {\n  align-self: center;\n  border-left-color: #fff;\n  border-right: none;\n}\n[dir=rtl] .maplibregl-popup-anchor-left {\n  flex-direction: row-reverse;\n}\n[dir=rtl] .maplibregl-popup-anchor-right {\n  flex-direction: row;\n}\n[dir=rtl] .maplibregl-popup-anchor-top-left .maplibregl-popup-tip {\n  align-self: flex-end;\n}\n[dir=rtl] .maplibregl-popup-anchor-top-right .maplibregl-popup-tip {\n  align-self: flex-start;\n}\n[dir=rtl] .maplibregl-popup-anchor-bottom-left .maplibregl-popup-tip {\n  align-self: flex-end;\n}\n[dir=rtl] .maplibregl-popup-anchor-bottom-right .maplibregl-popup-tip {\n  align-self: flex-start;\n}\n.maplibregl-popup-close-button {\n  background-color: transparent;\n  border: 0;\n  border-radius: 0 3px 0 0;\n  cursor: pointer;\n  position: absolute;\n  right: 0;\n  top: 0;\n}\n.maplibregl-popup-close-button:hover {\n  background-color: rgba(0, 0, 0, .05);\n}\n.maplibregl-popup-content {\n  background: #fff;\n  border-radius: 3px;\n  box-shadow: 0 1px 2px rgba(0, 0, 0, .1);\n  padding: 15px 10px;\n  pointer-events: auto;\n  position: relative;\n}\n.maplibregl-popup-anchor-top-left .maplibregl-popup-content {\n  border-top-left-radius: 0;\n}\n.maplibregl-popup-anchor-top-right .maplibregl-popup-content {\n  border-top-right-radius: 0;\n}\n.maplibregl-popup-anchor-bottom-left .maplibregl-popup-content {\n  border-bottom-left-radius: 0;\n}\n.maplibregl-popup-anchor-bottom-right .maplibregl-popup-content {\n  border-bottom-right-radius: 0;\n}\n.maplibregl-popup-track-pointer {\n  display: none;\n}\n.maplibregl-popup-track-pointer * {\n  pointer-events: none;\n  -webkit-user-select: none;\n  -moz-user-select: none;\n  user-select: none;\n}\n.maplibregl-map:hover .maplibregl-popup-track-pointer {\n  display: flex;\n}\n.maplibregl-map:active .maplibregl-popup-track-pointer {\n  display: none;\n}\n.maplibregl-marker {\n  left: 0;\n  position: absolute;\n  top: 0;\n  transition: opacity .2s;\n  will-change: transform;\n}\n.maplibregl-user-location-dot,\n.maplibregl-user-location-dot:before {\n  background-color: #1da1f2;\n  border-radius: 50%;\n  height: 15px;\n  width: 15px;\n}\n.maplibregl-user-location-dot:before {\n  animation: maplibregl-user-location-dot-pulse 2s infinite;\n  content: \"\";\n  position: absolute;\n}\n.maplibregl-user-location-dot:after {\n  border: 2px solid #fff;\n  border-radius: 50%;\n  box-shadow: 0 0 3px rgba(0, 0, 0, .35);\n  box-sizing: border-box;\n  content: \"\";\n  height: 19px;\n  left: -2px;\n  position: absolute;\n  top: -2px;\n  width: 19px;\n}\n@media (prefers-reduced-motion: reduce) {\n  .maplibregl-user-location-dot:before {\n    animation: none;\n  }\n}\n@keyframes maplibregl-user-location-dot-pulse {\n  0% {\n    opacity: 1;\n    transform: scale(1);\n  }\n  70% {\n    opacity: 0;\n    transform: scale(3);\n  }\n  to {\n    opacity: 0;\n    transform: scale(1);\n  }\n}\n.maplibregl-user-location-dot-stale {\n  background-color: #aaa;\n}\n.maplibregl-user-location-dot-stale:after {\n  display: none;\n}\n.maplibregl-user-location-accuracy-circle {\n  background-color: #1da1f233;\n  border-radius: 100%;\n  height: 1px;\n  width: 1px;\n}\n.maplibregl-crosshair,\n.maplibregl-crosshair .maplibregl-interactive,\n.maplibregl-crosshair .maplibregl-interactive:active {\n  cursor: crosshair;\n}\n.maplibregl-boxzoom {\n  background: #fff;\n  border: 2px dotted #202020;\n  height: 0;\n  left: 0;\n  opacity: .5;\n  position: absolute;\n  top: 0;\n  width: 0;\n}\n.maplibregl-cooperative-gesture-screen {\n  align-items: center;\n  background: rgba(0, 0, 0, .4);\n  color: #fff;\n  display: flex;\n  font-size: 1.4em;\n  inset: 0;\n  justify-content: center;\n  line-height: 1.2;\n  opacity: 0;\n  padding: 1rem;\n  pointer-events: none;\n  position: absolute;\n  transition: opacity 1s ease 1s;\n  z-index: 99999;\n}\n.maplibregl-cooperative-gesture-screen.maplibregl-show {\n  opacity: 1;\n  transition: opacity .05s;\n}\n.maplibregl-cooperative-gesture-screen .maplibregl-mobile-message {\n  display: none;\n}\n@media (hover: none), (pointer: coarse) {\n  .maplibregl-cooperative-gesture-screen .maplibregl-desktop-message {\n    display: none;\n  }\n  .maplibregl-cooperative-gesture-screen .maplibregl-mobile-message {\n    display: block;\n  }\n}\n.maplibregl-pseudo-fullscreen {\n  height: 100% !important;\n  left: 0 !important;\n  position: fixed !important;\n  top: 0 !important;\n  width: 100% !important;\n  z-index: 99999;\n}\n\n/* src/client/styles/tokens.css */\n.tf-page {\n  container: tf / inline-size;\n  --tf-font-scale: 1;\n  --tf-paper: #f7f8f4;\n  --tf-stone: #eceeea;\n  --tf-ink: #1c2528;\n  --tf-muted: #5d6a6c;\n  --tf-rule: #c7cfc9;\n  --tf-rule-strong: #a9b5ae;\n  --tf-oxblood: #782e2a;\n  --tf-on-accent: #ffffff;\n  --tf-steel: #35566b;\n  --tf-moss: #4f6f63;\n  --tf-sea: #dfe6e2;\n  --tf-land: #c6d2cb;\n  --tf-land-line: #aebcb4;\n  --tf-kind-human: var(--tf-steel);\n  --tf-kind-agent: var(--tf-moss);\n  --tf-kind-wait: #8a6a2f;\n  --tf-kind-auto: var(--tf-oxblood);\n  --tf-run: var(--tf-steel);\n  --tf-run-await: #8a6a2f;\n  --tf-run-ok: var(--tf-moss);\n  --tf-run-bad: var(--tf-oxblood);\n  --tf-run-idle: var(--tf-muted);\n  --tf-switch-knob: #ffffff;\n  --tf-hover: rgba(28, 37, 40, 0.045);\n  --tf-focus: rgba(120, 46, 42, 0.28);\n  box-sizing: border-box;\n  height: 100%;\n  min-height: 0;\n  padding-top: var(--dsh-frame-top-clearance, 0px);\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  font-family:\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    \"Noto Sans CJK SC\",\n    system-ui,\n    sans-serif;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  line-height: 1.55;\n}\n.tf-page *,\n.tf-page *::before,\n.tf-page *::after {\n  box-sizing: border-box;\n}\n.tf-page--dark {\n  --tf-paper: #1a2024;\n  --tf-stone: #12171a;\n  --tf-ink: #e7e3d8;\n  --tf-muted: #98a29d;\n  --tf-rule: #343d40;\n  --tf-rule-strong: #4b575a;\n  --tf-oxblood: #c25a4d;\n  --tf-on-accent: #17100f;\n  --tf-steel: #7fa3b8;\n  --tf-moss: #7fae9b;\n  --tf-sea: #162026;\n  --tf-land: #24322e;\n  --tf-land-line: #35463f;\n  --tf-kind-human: var(--tf-steel);\n  --tf-kind-agent: var(--tf-moss);\n  --tf-kind-wait: #c9a45c;\n  --tf-kind-auto: var(--tf-oxblood);\n  --tf-run: var(--tf-steel);\n  --tf-run-await: #c9a45c;\n  --tf-run-ok: var(--tf-moss);\n  --tf-run-bad: var(--tf-oxblood);\n  --tf-run-idle: var(--tf-muted);\n  --tf-switch-knob: #f2eee4;\n  --tf-hover: rgba(231, 227, 216, 0.05);\n  --tf-focus: rgba(194, 90, 77, 0.3);\n}\n.tf-page :focus-visible {\n  outline: 2px solid var(--tf-focus);\n  outline-offset: 1px;\n}\n.tf-serif {\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    \"Noto Serif CJK SC\",\n    serif;\n}\n.tf-num {\n  font-variant-numeric: tabular-nums;\n}\n@keyframes tf-crossfade {\n  from {\n    opacity: 0;\n    transform: translateY(4px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n@keyframes tf-route-flow {\n  to {\n    stroke-dashoffset: -18;\n  }\n}\n@keyframes tf-shimmer {\n  from {\n    background-position: 100% 0;\n  }\n  to {\n    background-position: -100% 0;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .tf-page *,\n  .tf-page *::before,\n  .tf-page *::after {\n    animation-duration: 0.01ms !important;\n    animation-iteration-count: 1 !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n\n/* src/client/styles/shell.css */\n.tf-topbar {\n  flex: none;\n  min-height: 58px;\n  padding: 0 20px;\n  display: flex;\n  align-items: center;\n  gap: 22px;\n  background: var(--tf-paper);\n  border-bottom: 3px double var(--tf-rule);\n}\n.tf-brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  min-width: 0;\n}\n.tf-brand__mark {\n  width: 34px;\n  height: 34px;\n  display: grid;\n  place-items: center;\n  border: 1.5px solid var(--tf-ink);\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-brand__text {\n  min-width: 0;\n}\n.tf-brand__name {\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    \"Noto Serif CJK SC\",\n    serif;\n  font-size: calc(16px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n  line-height: 1.2;\n}\n.tf-crumbs {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n  margin-top: 2px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-crumbs__current {\n  max-width: 260px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.tf-crumbs__sep {\n  opacity: 0.55;\n}\n.tf-sync {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-sync__dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--tf-moss);\n}\n.tf-sync[data-state=connecting] .tf-sync__dot {\n  background: var(--tf-steel);\n  animation: tf-pulse 1.4s ease-in-out infinite;\n}\n.tf-sync[data-state=offline] .tf-sync__dot {\n  background: var(--tf-oxblood);\n}\n@keyframes tf-pulse {\n  50% {\n    opacity: 0.3;\n  }\n}\n.tf-topbar__actions {\n  margin-left: auto;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.tf-segmented {\n  display: flex;\n  border: 1px solid var(--tf-rule-strong);\n}\n.tf-segmented button {\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 5px 12px;\n  font: inherit;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-segmented button + button {\n  border-left: 1px solid var(--tf-rule-strong);\n}\n.tf-segmented button[aria-pressed=true] {\n  background: var(--tf-ink);\n  color: var(--tf-paper);\n}\n.tf-icon-button {\n  width: 30px;\n  height: 30px;\n  display: grid;\n  place-items: center;\n  border: 1px solid var(--tf-rule-strong);\n  background: transparent;\n  color: var(--tf-ink);\n  cursor: pointer;\n}\n.tf-icon-button:hover,\n.tf-button:hover {\n  border-color: var(--tf-oxblood);\n  color: var(--tf-oxblood);\n}\n.tf-button {\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  padding: 6px 13px;\n  font: inherit;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-button--primary {\n  background: var(--tf-oxblood);\n  border-color: var(--tf-oxblood);\n  color: var(--tf-on-accent);\n}\n.tf-button--primary:hover {\n  filter: brightness(1.06);\n  color: var(--tf-on-accent);\n}\n.tf-button:disabled,\n.tf-icon-button:disabled {\n  opacity: 0.5;\n  cursor: default;\n}\n.tf-shell {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: 236px minmax(0, 1fr) 352px;\n  animation: tf-crossfade 280ms ease-out;\n}\n@container tf (max-width: 1180px) {\n  .tf-shell {\n    grid-template-columns: 204px minmax(0, 1fr) 316px;\n  }\n  .tf-topbar {\n    gap: 14px;\n    padding: 0 14px;\n  }\n  .tf-crumbs__current {\n    max-width: 140px;\n  }\n}\n.tf-state {\n  position: relative;\n  z-index: 1;\n  max-width: 380px;\n  padding: 24px;\n  text-align: center;\n}\n.tf-state h2 {\n  margin: 0 0 8px;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(20px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  letter-spacing: 0.02em;\n}\n.tf-state p {\n  margin: 0 0 16px;\n  color: var(--tf-muted);\n}\n.tf-state--small {\n  max-width: none;\n  padding: 24px 18px;\n  text-align: left;\n}\n.tf-state--small h2 {\n  font-size: calc(16px * var(--tf-font-scale, 1));\n}\n.tf-state--small p {\n  margin-bottom: 0;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-skeleton {\n  background:\n    linear-gradient(\n      90deg,\n      var(--tf-rule) 25%,\n      transparent 37%,\n      var(--tf-rule) 63%);\n  background-size: 400% 100%;\n  animation: tf-shimmer 1.4s ease infinite;\n  opacity: 0.4;\n}\n.tf-state__actions {\n  display: flex;\n  justify-content: center;\n  gap: 8px;\n  margin-top: 4px;\n}\n\n/* src/client/styles/rail.css */\n.tf-rail {\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-paper);\n  border-right: 1px solid var(--tf-rule);\n}\n.tf-rail__head {\n  flex: none;\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 15px 14px 12px 16px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-rail__title {\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(15px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-rail__count {\n  margin-top: 2px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-rail__new {\n  border: 1px solid var(--tf-rule-strong);\n  background: transparent;\n  color: var(--tf-ink);\n  padding: 4px 9px;\n  font: inherit;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-rail__new:hover {\n  border-color: var(--tf-oxblood);\n  color: var(--tf-oxblood);\n}\n.tf-rail__body {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 6px 0 18px;\n}\n.tf-rail__skeleton {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 14px 16px;\n}\n.tf-rail__skeleton span {\n  height: 34px;\n  display: block;\n}\n.tf-rail__group-title {\n  display: flex;\n  justify-content: space-between;\n  padding: 13px 16px 5px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-rail__group ul {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-process {\n  width: 100%;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  padding: 8px 14px 9px 16px;\n  border: 0;\n  border-left: 2px solid transparent;\n  background: transparent;\n  color: var(--tf-ink);\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n.tf-process:hover {\n  background: var(--tf-hover);\n}\n.tf-process--on {\n  border-left-color: var(--tf-oxblood);\n  background: var(--tf-hover);\n}\n.tf-process--on .tf-process__name {\n  font-weight: 500;\n}\n.tf-process__name {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n}\n.tf-process__meta {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  font-variant-numeric: tabular-nums;\n}\n.tf-status {\n  display: inline-block;\n  padding: 0 5px;\n  border: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-status--published {\n  border-color: var(--tf-oxblood);\n  color: var(--tf-oxblood);\n}\n.tf-status--archived {\n  border-color: var(--tf-rule-strong);\n  color: var(--tf-muted);\n}\n.tf-stamp {\n  display: inline-block;\n  padding: 3px 7px;\n  border: 1.5px solid var(--tf-oxblood);\n  color: var(--tf-oxblood);\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  letter-spacing: 0.18em;\n  transform: rotate(-2deg);\n}\n.tf-stamp--draft,\n.tf-stamp--archived {\n  border-color: var(--tf-muted);\n  color: var(--tf-muted);\n}\n.tf-rail__empty,\n.tf-rail__error {\n  padding: 14px 16px;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-rail__empty p,\n.tf-rail__error p {\n  margin: 0 0 8px;\n}\n.tf-rail__retry {\n  border: 0;\n  border-bottom: 1px solid currentColor;\n  background: transparent;\n  color: var(--tf-oxblood);\n  padding: 0;\n  font: inherit;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-rail__foot {\n  flex: none;\n  padding: 10px 16px 14px;\n  border-top: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-rail__import {\n  display: block;\n  width: 100%;\n  margin-bottom: 5px;\n  border: 1px dashed var(--tf-rule-strong);\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 5px 8px;\n  font: inherit;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-rail__import:disabled {\n  opacity: 0.65;\n}\n.tf-modal {\n  position: fixed;\n  inset: 0;\n  z-index: 1000;\n  display: grid;\n  place-items: center;\n  padding: 24px;\n  background: rgba(18, 23, 26, 0.42);\n  backdrop-filter: blur(3px);\n  animation: tf-crossfade 180ms ease-out;\n}\n.tf-dialog {\n  width: min(480px, 100%);\n  background: var(--tf-paper);\n  border: 1px solid var(--tf-rule-strong);\n  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);\n  animation: tf-dialog-in 220ms cubic-bezier(0.2, 0.7, 0.2, 1);\n}\n@keyframes tf-dialog-in {\n  from {\n    opacity: 0;\n    transform: translateY(10px) scale(0.995);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0) scale(1);\n  }\n}\n.tf-dialog__head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 16px;\n  padding: 18px 20px 14px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-dialog__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-dialog__head h2 {\n  margin: 3px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(19px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-field {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  margin: 15px 20px 0;\n}\n.tf-field > span {\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-field em {\n  font-style: normal;\n  opacity: 0.7;\n}\n.tf-field input,\n.tf-field textarea {\n  width: 100%;\n  border: 1px solid var(--tf-rule);\n  border-radius: 0;\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  padding: 8px 10px;\n  font: inherit;\n  resize: vertical;\n}\n.tf-field input::placeholder,\n.tf-field textarea::placeholder {\n  color: var(--tf-muted);\n  opacity: 0.65;\n}\n.tf-form-error {\n  margin: 12px 20px 0;\n  color: var(--tf-oxblood);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-dialog__actions {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  padding: 18px 20px 20px;\n}\n.tf-rail__group-title--pin {\n  color: var(--tf-oxblood);\n}\n.tf-process-row {\n  position: relative;\n  display: flex;\n}\n.tf-process-row .tf-process {\n  flex: 1;\n  min-width: 0;\n  padding-right: 34px;\n}\n.tf-process__pin {\n  position: absolute;\n  top: 7px;\n  right: 7px;\n  width: 22px;\n  height: 22px;\n  display: grid;\n  place-items: center;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 0;\n  font: inherit;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  line-height: 1;\n  opacity: 0;\n  cursor: pointer;\n}\n.tf-process-row:hover .tf-process__pin,\n.tf-process__pin:focus-visible,\n.tf-process__pin--on {\n  opacity: 1;\n}\n.tf-process__pin--on {\n  color: var(--tf-oxblood);\n}\n.tf-process__pin:hover {\n  color: var(--tf-oxblood);\n}\n@media (hover: none) {\n  .tf-process__pin {\n    opacity: 1;\n  }\n}\n.tf-rail__file {\n  display: none;\n}\n.tf-rail__new:disabled,\n.tf-rail__retry:disabled {\n  opacity: 0.45;\n  cursor: default;\n}\n.tf-dialog--action {\n  width: min(460px, 100%);\n}\n.tf-dialog__message {\n  margin: 16px 20px 0;\n  color: var(--tf-muted);\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  line-height: 1.65;\n}\n.tf-dialog__details {\n  max-height: 180px;\n  margin: 10px 20px 0;\n  padding-left: 18px;\n  overflow-y: auto;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-dialog--settings {\n  width: min(540px, 100%);\n}\n.tf-settings__section {\n  padding: 16px 20px 2px;\n}\n.tf-settings__label {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 16px;\n}\n.tf-settings__label h3 {\n  margin: 0;\n  font-size: calc(14px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-settings__label p {\n  margin: 4px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-settings__reset {\n  flex: none;\n  border: 0;\n  border-bottom: 1px solid currentColor;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 0;\n  font: inherit;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-settings__reset:disabled {\n  opacity: 0.4;\n  cursor: default;\n}\n.tf-font-options {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 6px;\n  margin-top: 12px;\n}\n.tf-font-option {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 2px;\n  padding: 9px 10px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n.tf-font-option:hover {\n  border-color: var(--tf-rule-strong);\n}\n.tf-font-option[aria-checked=true] {\n  border-color: var(--tf-oxblood);\n  background: color-mix(in srgb, var(--tf-oxblood) 6%, var(--tf-paper));\n  color: var(--tf-oxblood);\n}\n.tf-font-option strong {\n  font-weight: 500;\n  line-height: 1.2;\n}\n.tf-font-option small {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-font-preview {\n  margin-top: 14px;\n  padding: 12px 14px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-font-preview__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-font-preview p {\n  margin: 5px 0 4px;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(17px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n}\n.tf-font-preview small {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n@container tf (max-width: 640px) {\n  .tf-font-options {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n}\n\n/* src/client/styles/canvas.css */\n.tf-canvas {\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-stone);\n}\n.tf-canvas__head {\n  flex: none;\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 18px;\n  padding: 15px 22px 11px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-canvas__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-canvas__title {\n  margin: 2px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(24px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  letter-spacing: 0.02em;\n  line-height: 1.3;\n  overflow-wrap: anywhere;\n}\n.tf-canvas__meta {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-canvas__stage {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  place-items: center;\n  overflow: hidden;\n}\n.tf-canvas__grid {\n  position: absolute;\n  inset: 0;\n  background-image: radial-gradient(var(--tf-rule) 0.7px, transparent 0.7px);\n  background-size: 18px 18px;\n  opacity: 0.55;\n}\n.tf-canvas__empty {\n  position: relative;\n  z-index: 1;\n  max-width: 440px;\n  padding: 24px;\n  text-align: center;\n}\n.tf-canvas__empty h2 {\n  margin: 0 0 8px;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(21px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-canvas__empty p {\n  margin: 0;\n  color: var(--tf-muted);\n  text-wrap: balance;\n}\n.tf-canvas__empty-mark {\n  display: flex;\n  justify-content: center;\n  gap: 6px;\n  margin-bottom: 18px;\n}\n.tf-canvas__empty-mark span {\n  width: 3px;\n  height: 28px;\n  background: var(--tf-steel);\n}\n.tf-canvas__empty-mark span:nth-child(2) {\n  background: var(--tf-moss);\n}\n.tf-canvas__empty-mark span:nth-child(3) {\n  background: var(--tf-rule-strong);\n}\n.tf-canvas__empty-mark span:nth-child(4) {\n  background: var(--tf-oxblood);\n}\n.tf-legend {\n  position: absolute;\n  left: 18px;\n  bottom: 16px;\n  display: flex;\n  gap: 14px;\n  margin: 0;\n  padding: 7px 10px;\n  border: 1px solid var(--tf-rule);\n  background: color-mix(in srgb, var(--tf-paper) 88%, transparent);\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  list-style: none;\n}\n.tf-legend li {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n}\n.tf-legend i {\n  width: 3px;\n  height: 12px;\n  background: var(--tf-steel);\n}\n.tf-legend [data-type=agent] i {\n  background: var(--tf-moss);\n}\n.tf-legend [data-type=wait] i {\n  background: var(--tf-rule-strong);\n}\n.tf-legend [data-type=tool] i {\n  background: var(--tf-oxblood);\n}\n.tf-canvas__loading {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  padding: 40px;\n}\n.tf-canvas__loading span {\n  height: 56px;\n}\n.tf-canvas__loading span:nth-child(1) {\n  width: 38%;\n  height: 26px;\n}\n.tf-canvas__loading span:nth-child(2) {\n  width: 72%;\n  height: 120px;\n}\n.tf-canvas__loading span:nth-child(3) {\n  width: 54%;\n  height: 42px;\n}\n.react-flow__edge.tf-flow-edge--done path {\n  stroke: var(--tf-run-ok);\n}\n.react-flow__edge.tf-flow-edge--active path {\n  stroke: var(--tf-run);\n}\n.react-flow__edge.tf-flow-edge--failed path {\n  stroke: var(--tf-run-bad);\n}\n.tf-run-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 2px 7px;\n  border: 1px solid currentColor;\n  color: var(--tf-run-idle);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  white-space: nowrap;\n}\n.tf-run-pill i {\n  width: 4px;\n  height: 4px;\n  flex: none;\n  border-radius: 50%;\n  background: currentColor;\n}\n.tf-run-pill b {\n  font-weight: 500;\n  opacity: 0.68;\n}\n.tf-run-pill--running {\n  color: var(--tf-run);\n}\n.tf-run-pill--running i {\n  animation: tf-run-pulse 1.4s ease-in-out infinite;\n}\n.tf-run-pill--queued {\n  color: var(--tf-run-idle);\n}\n.tf-run-pill--paused {\n  color: var(--tf-run-await);\n}\n.tf-run-pill--interrupted {\n  color: var(--tf-run-bad);\n  border-style: dashed;\n}\n.tf-run-pill--completed {\n  color: var(--tf-run-ok);\n}\n.tf-run-pill--failed {\n  color: var(--tf-run-bad);\n}\n.tf-run-pill--cancelled {\n  color: var(--tf-run-idle);\n}\n.tf-run-stamp {\n  display: inline-flex;\n  align-items: center;\n  gap: 9px;\n  padding: 6px 12px;\n  border: 1px solid currentColor;\n  color: var(--tf-run-idle);\n}\n.tf-run-stamp i {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: currentColor;\n}\n.tf-run-stamp small {\n  display: block;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.14em;\n  line-height: 1.3;\n}\n.tf-run-stamp strong {\n  display: block;\n  color: currentColor;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(15px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  letter-spacing: 0.04em;\n  line-height: 1.35;\n}\n.tf-run-stamp--running {\n  color: var(--tf-run);\n}\n.tf-run-stamp--running i {\n  animation: tf-run-pulse 1.4s ease-in-out infinite;\n}\n.tf-run-stamp--paused {\n  color: var(--tf-run-await);\n}\n.tf-run-stamp--interrupted,\n.tf-run-stamp--failed {\n  color: var(--tf-run-bad);\n}\n.tf-run-stamp--completed {\n  color: var(--tf-run-ok);\n}\n.tf-run-stamp--cancelled {\n  color: var(--tf-run-idle);\n}\n.tf-step-status {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  color: var(--tf-run-idle);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-step-status i {\n  width: 4px;\n  height: 4px;\n  border-radius: 50%;\n  background: currentColor;\n}\n.tf-step-status--running {\n  color: var(--tf-run);\n}\n.tf-step-status--awaiting-input {\n  color: var(--tf-run-await);\n}\n.tf-step-status--succeeded {\n  color: var(--tf-run-ok);\n}\n.tf-step-status--failed {\n  color: var(--tf-run-bad);\n}\n.tf-step-status b {\n  font-weight: 500;\n  opacity: 0.7;\n}\n.tf-run-controls {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n}\n.tf-run-controls--compact .tf-button {\n  padding: 4px 9px;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-run-controls__hint {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n\n/* src/client/styles/editor.css */\n.tf-editor-bar {\n  flex: none;\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  min-height: 44px;\n  padding: 6px 14px;\n  background: var(--tf-paper);\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-editor-bar__group {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n}\n.tf-editor-bar__spacer {\n  flex: 1;\n  min-width: 8px;\n}\n.tf-editor-bar__status {\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-editor-bar__status--dirty {\n  color: var(--tf-oxblood);\n}\n.tf-kind-button {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  padding: 4px 8px;\n  font: inherit;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-kind-button i {\n  width: 3px;\n  height: 12px;\n  background: var(--tf-kind-human);\n}\n.tf-kind-button[data-kind=agent] i {\n  background: var(--tf-kind-agent);\n}\n.tf-kind-button[data-kind=wait] i {\n  background: var(--tf-kind-wait);\n}\n.tf-kind-button[data-kind=auto] i {\n  background: var(--tf-kind-auto);\n}\n.tf-kind-button:hover:not(:disabled) {\n  border-color: var(--tf-rule-strong);\n  background: var(--tf-hover);\n}\n.tf-kind-button:disabled {\n  opacity: 0.45;\n  cursor: default;\n}\n.tf-button--small {\n  padding: 4px 9px;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-button--ghost {\n  border-color: transparent;\n  color: var(--tf-muted);\n}\n.tf-button--ghost:hover {\n  border-color: var(--tf-rule-strong);\n  color: var(--tf-oxblood);\n}\n.tf-button--danger {\n  border-color: var(--tf-oxblood);\n  color: var(--tf-oxblood);\n  background: transparent;\n}\n.tf-button--danger:hover {\n  background: var(--tf-oxblood);\n  color: var(--tf-on-accent);\n}\n.tf-notice {\n  flex: none;\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n  padding: 8px 14px;\n  border-bottom: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-notice--error {\n  border-left: 3px solid var(--tf-oxblood);\n}\n.tf-notice--info {\n  border-left: 3px solid var(--tf-steel);\n}\n.tf-notice--warn {\n  border-left: 3px solid var(--tf-kind-wait);\n}\n.tf-notice__body {\n  flex: 1;\n  min-width: 0;\n}\n.tf-notice__body ul {\n  margin: 4px 0 0;\n  padding-left: 16px;\n  color: var(--tf-muted);\n}\n.tf-notice__action,\n.tf-notice__close {\n  flex: none;\n  border: 0;\n  border-bottom: 1px solid currentColor;\n  background: transparent;\n  color: var(--tf-oxblood);\n  padding: 0;\n  font: inherit;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-notice__close {\n  border: 0;\n  color: var(--tf-muted);\n  font-size: calc(15px * var(--tf-font-scale, 1));\n  line-height: 1;\n}\n.tf-canvas__stage--flow {\n  display: block;\n}\n.tf-flow {\n  position: absolute;\n  inset: 0;\n}\n.tf-flow .react-flow__pane {\n  cursor: default;\n}\n.tf-flow .react-flow__background {\n  opacity: 0.7;\n}\n.tf-flow .react-flow__controls {\n  border: 1px solid var(--tf-rule);\n  border-radius: 0;\n  box-shadow: none;\n  overflow: hidden;\n}\n.tf-flow .react-flow__controls-button {\n  width: 24px;\n  height: 24px;\n  border-bottom: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n  fill: var(--tf-ink);\n  color: var(--tf-ink);\n}\n.tf-flow .react-flow__controls-button:hover {\n  background: var(--tf-hover);\n}\n.tf-flow .react-flow__controls-button:last-child {\n  border-bottom: 0;\n}\n.tf-flow .react-flow__attribution {\n  background: transparent;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-flow .react-flow__edge-path {\n  stroke: var(--tf-rule-strong);\n  stroke-width: 1.2;\n}\n.tf-flow .react-flow__edge.selected .react-flow__edge-path {\n  stroke: var(--tf-oxblood);\n  stroke-width: 1.6;\n}\n.tf-flow .react-flow__connection-path {\n  stroke: var(--tf-oxblood);\n  stroke-width: 1.3;\n}\n.react-flow__node-step {\n  width: 216px;\n}\n.tf-node {\n  position: relative;\n  min-height: 62px;\n  padding: 9px 12px 10px 14px;\n  border: 1px solid var(--tf-rule);\n  border-left: 3px solid var(--tf-kind-human);\n  border-radius: 0;\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  font-family:\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    \"Noto Sans CJK SC\",\n    system-ui,\n    sans-serif;\n  box-shadow: none;\n}\n.tf-node--agent {\n  border-left-color: var(--tf-kind-agent);\n}\n.tf-node--wait {\n  border-left-color: var(--tf-kind-wait);\n}\n.tf-node--auto {\n  border-left-color: var(--tf-kind-auto);\n}\n.tf-node[data-selected=true] {\n  outline: 1.5px solid var(--tf-oxblood);\n  outline-offset: 1px;\n  border-color: var(--tf-rule-strong);\n}\n.tf-node[data-run-status] {\n  transition: border-color 180ms ease, background-color 180ms ease;\n}\n.tf-node[data-run-status=running] {\n  border-color: color-mix(in srgb, var(--tf-run) 55%, var(--tf-rule));\n  background: color-mix(in srgb, var(--tf-run) 5%, var(--tf-paper));\n}\n.tf-node[data-run-status=awaiting-input] {\n  border-color: var(--tf-run-await);\n  background: color-mix(in srgb, var(--tf-run-await) 7%, var(--tf-paper));\n}\n.tf-node[data-run-status=succeeded] {\n  border-color: color-mix(in srgb, var(--tf-run-ok) 55%, var(--tf-rule));\n}\n.tf-node[data-run-status=failed] {\n  border-color: var(--tf-run-bad);\n}\n.tf-node[data-run-status=skipped] {\n  border-color: var(--tf-rule);\n  opacity: 0.72;\n}\n.tf-node[data-run-current=true] {\n  box-shadow: 0 0 0 1px color-mix(in srgb, var(--tf-run) 35%, transparent), 0 8px 22px color-mix(in srgb, var(--tf-run) 12%, transparent);\n}\n.tf-node__run {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  margin-left: auto;\n  color: var(--tf-run-idle);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.04em;\n  white-space: nowrap;\n}\n.tf-node__run i {\n  width: 4px;\n  height: 4px;\n  border-radius: 50%;\n  background: currentColor;\n}\n.tf-node__run b {\n  font-weight: 500;\n  opacity: 0.75;\n}\n.tf-node__run--running {\n  color: var(--tf-run);\n}\n.tf-node__run--running i {\n  animation: tf-run-pulse 1.4s ease-in-out infinite;\n}\n.tf-node__run--awaiting-input {\n  color: var(--tf-run-await);\n}\n.tf-node__run--succeeded {\n  color: var(--tf-run-ok);\n}\n.tf-node__run--failed {\n  color: var(--tf-run-bad);\n}\n.tf-node__run--skipped {\n  color: var(--tf-run-idle);\n}\n.tf-node__progress {\n  position: absolute;\n  right: 12px;\n  bottom: 5px;\n  left: 14px;\n  height: 2px;\n  overflow: hidden;\n  background: var(--tf-rule);\n}\n.tf-node__progress span {\n  display: block;\n  height: 100%;\n  background: var(--tf-run);\n  transition: width 320ms ease;\n}\n@keyframes tf-run-pulse {\n  50% {\n    opacity: 0.25;\n  }\n}\n.tf-node__head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-node__kind {\n  color: var(--tf-kind-human);\n}\n.tf-node--agent .tf-node__kind {\n  color: var(--tf-kind-agent);\n}\n.tf-node--wait .tf-node__kind {\n  color: var(--tf-kind-wait);\n}\n.tf-node--auto .tf-node__kind {\n  color: var(--tf-kind-auto);\n}\n.tf-node__req-dot {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--tf-oxblood);\n}\n.tf-node__title {\n  margin-top: 3px;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.35;\n  overflow-wrap: anywhere;\n}\n.tf-node__desc {\n  display: -webkit-box;\n  margin-top: 3px;\n  overflow: hidden;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 2;\n}\n.tf-node__handle {\n  width: 7px;\n  height: 7px;\n  border: 1px solid var(--tf-rule-strong);\n  border-radius: 50%;\n  background: var(--tf-paper);\n}\n.tf-node__handle:hover {\n  border-color: var(--tf-oxblood);\n  background: var(--tf-oxblood);\n}\n.tf-graph-empty {\n  position: absolute;\n  inset: 0;\n  display: grid;\n  place-content: center;\n  max-width: none;\n  padding: 24px;\n  text-align: center;\n  pointer-events: none;\n}\n.tf-graph-empty h2 {\n  margin: 0 0 8px;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(21px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-graph-empty p {\n  max-width: 420px;\n  margin: 0 auto;\n  color: var(--tf-muted);\n  text-wrap: balance;\n}\n@container tf (max-width: 1180px) {\n  .tf-editor-bar {\n    gap: 6px;\n    padding: 6px 10px;\n  }\n}\n.tf-editor-bar__actions {\n  margin-left: auto;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: nowrap;\n}\n.tf-button--primary:disabled {\n  background: var(--tf-rule);\n  border-color: var(--tf-rule);\n  color: var(--tf-muted);\n  opacity: 1;\n}\n.tf-node__handle {\n  border-color: var(--tf-rule-strong);\n}\n.tf-flow .react-flow__minimap {\n  width: 168px;\n  height: 104px;\n  overflow: hidden;\n  border: 1px solid var(--tf-rule);\n  border-radius: 0;\n  background: var(--tf-paper);\n}\n.tf-flow .react-flow__minimap-svg {\n  display: block;\n  width: 100%;\n  height: 100%;\n}\n.tf-minimap-dock {\n  position: absolute;\n  top: 119px;\n  right: 15px;\n  z-index: 6;\n  width: 168px;\n  height: 26px;\n  display: flex;\n  align-items: stretch;\n  border: 1px solid var(--tf-rule);\n  border-top: 0;\n  background: var(--tf-paper);\n  color: var(--tf-muted);\n}\n.tf-minimap-dock button {\n  flex: none;\n  width: 26px;\n  border: 0;\n  background: transparent;\n  color: var(--tf-ink);\n  font: inherit;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  line-height: 1;\n  white-space: nowrap;\n  cursor: pointer;\n}\n.tf-minimap-dock button:hover {\n  background: var(--tf-hover);\n  color: var(--tf-oxblood);\n}\n.tf-minimap-dock__zoom {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  border-left: 1px solid var(--tf-rule);\n  border-right: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-minimap-dock button.tf-minimap-dock__fit {\n  flex: none;\n  width: auto;\n  padding: 0 9px;\n  border-left: 1px solid var(--tf-rule);\n  color: var(--tf-ink);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.06em;\n  white-space: nowrap;\n}\n.tf-step-menu-layer {\n  position: fixed;\n  inset: 0;\n  z-index: 80;\n}\n.tf-step-menu {\n  position: fixed;\n  width: 236px;\n  padding: 6px;\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-paper);\n  box-shadow: 0 18px 44px rgba(8, 12, 14, 0.24);\n  animation: tf-step-menu-in 140ms cubic-bezier(0.2, 0.8, 0.2, 1) both;\n}\n@keyframes tf-step-menu-in {\n  from {\n    opacity: 0;\n    transform: translateY(-4px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n.tf-step-menu__head {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  padding: 7px 9px 9px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-step-menu__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.14em;\n}\n.tf-step-menu__head strong {\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(14px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-step-menu__item {\n  width: 100%;\n  display: flex;\n  align-items: stretch;\n  gap: 9px;\n  margin-top: 3px;\n  padding: 8px 9px;\n  border: 0;\n  background: transparent;\n  color: var(--tf-ink);\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n.tf-step-menu__item:hover {\n  background: var(--tf-hover);\n}\n.tf-step-menu__item:focus-visible {\n  outline: 1.5px solid var(--tf-oxblood);\n  outline-offset: -1px;\n}\n.tf-step-menu__item > i {\n  width: 3px;\n  flex: none;\n}\n.tf-step-menu__item > span {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  min-width: 0;\n}\n.tf-step-menu__item strong {\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-step-menu__item small {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n}\n.tf-node--editing {\n  border-color: var(--tf-rule-strong);\n  outline: 1.5px solid var(--tf-oxblood);\n  outline-offset: 1px;\n  cursor: default;\n}\n.tf-node__kind-select {\n  max-width: 96px;\n  border: 0;\n  background: transparent;\n  color: var(--tf-kind-human);\n  padding: 0 12px 0 0;\n  font: inherit;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n  cursor: pointer;\n}\n.tf-node__kind-select option {\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n}\n.tf-node--agent .tf-node__kind-select {\n  color: var(--tf-kind-agent);\n}\n.tf-node--wait .tf-node__kind-select {\n  color: var(--tf-kind-wait);\n}\n.tf-node--auto .tf-node__kind-select {\n  color: var(--tf-kind-auto);\n}\n.tf-node__title-input,\n.tf-node__desc-input {\n  width: 100%;\n  border: 1px solid var(--tf-rule);\n  border-radius: 0;\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  padding: 4px 6px;\n  font: inherit;\n}\n.tf-node__title-input {\n  margin-top: 4px;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.35;\n}\n.tf-node__desc-input {\n  margin-top: 4px;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n  resize: none;\n}\n.tf-node__title-input:focus,\n.tf-node__desc-input:focus,\n.tf-node__kind-select:focus {\n  outline: 1px solid var(--tf-oxblood);\n  outline-offset: 0;\n}\n.tf-node__edit-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin-top: 6px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-node__edit-done {\n  border: 1px solid var(--tf-rule-strong);\n  background: transparent;\n  color: var(--tf-ink);\n  padding: 1px 7px;\n  font: inherit;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-node__edit-done:hover {\n  border-color: var(--tf-oxblood);\n  color: var(--tf-oxblood);\n}\n\n/* src/client/styles/inspector.css */\n.tf-inspector {\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-paper);\n  border-left: 1px solid var(--tf-rule);\n}\n.tf-inspector__tabs {\n  flex: none;\n  display: flex;\n  gap: 2px;\n  padding: 0 8px;\n  border-bottom: 1px solid var(--tf-rule);\n  overflow-x: auto;\n}\n.tf-inspector__tab {\n  border: 0;\n  border-bottom: 2px solid transparent;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 12px 7px 9px;\n  font: inherit;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n  cursor: pointer;\n}\n.tf-inspector__tab[aria-selected=true] {\n  border-bottom-color: var(--tf-oxblood);\n  color: var(--tf-ink);\n}\n.tf-inspector__body {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 16px 18px 28px;\n}\n.tf-inspector__title-row {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n}\n.tf-inspector__title-row h2 {\n  margin: 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(20px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.35;\n}\n.tf-inspector__desc {\n  margin: 8px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-meta {\n  margin: 18px 0 0;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-meta > div {\n  display: grid;\n  grid-template-columns: 86px minmax(0, 1fr);\n  gap: 8px;\n  padding: 7px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-meta dt {\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-meta dd {\n  margin: 0;\n  color: var(--tf-ink);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  text-align: right;\n}\n.tf-meta__id {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-family:\n    \"Cascadia Code\",\n    \"Consolas\",\n    monospace;\n  font-size: calc(10px * var(--tf-font-scale, 1)) !important;\n}\n.tf-reserved {\n  padding-top: 2px;\n}\n.tf-reserved h3 {\n  margin: 0 0 6px;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(17px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-reserved p {\n  margin: 0 0 12px;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-reserved__note {\n  border: 1px dashed var(--tf-rule-strong);\n  padding: 10px 12px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-preset-list {\n  margin: 14px 0 0;\n  padding: 0;\n  border-top: 1px solid var(--tf-rule);\n  list-style: none;\n}\n.tf-preset {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 10px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-preset__name {\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-preset__desc {\n  margin-top: 2px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-preset__state {\n  flex: none;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-inspector__skeleton {\n  display: block;\n  height: 44px;\n  margin-bottom: 12px;\n}\n.tf-route {\n  margin: 16px 0 0;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n}\n.tf-route figcaption {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 7px 10px;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-route__tag {\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.1em;\n}\n.tf-route__svg {\n  display: block;\n  width: 100%;\n  height: auto;\n}\n.tf-route__sea {\n  fill: var(--tf-sea);\n}\n.tf-route__grid path {\n  fill: none;\n  stroke: var(--tf-rule);\n  stroke-width: 0.5;\n  opacity: 0.55;\n}\n.tf-route__land {\n  fill: var(--tf-land);\n  stroke: var(--tf-land-line);\n  stroke-width: 0.7;\n}\n.tf-route__line {\n  fill: none;\n  stroke: var(--tf-oxblood);\n  stroke-width: 1.4;\n  stroke-dasharray: 4 5;\n  animation: tf-route-flow 6s linear infinite;\n}\n.tf-route__port circle {\n  fill: var(--tf-steel);\n}\n.tf-route__port--dest circle {\n  fill: var(--tf-moss);\n}\n.tf-route__halo {\n  opacity: 0.18;\n}\n.tf-route__port text {\n  fill: var(--tf-ink);\n  font-family:\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    sans-serif;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.06em;\n}\n.tf-route__stat {\n  fill: var(--tf-muted);\n  font-family:\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    sans-serif;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-focus {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  justify-content: center;\n  overflow-y: auto;\n  padding: 30px 24px 72px;\n  background: var(--tf-stone);\n  animation: tf-crossfade 280ms ease-out;\n}\n.tf-sheet {\n  width: min(720px, 100%);\n  align-self: flex-start;\n  padding: 26px 30px 34px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n}\n.tf-sheet__head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 16px;\n}\n.tf-sheet__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-sheet__title {\n  margin: 8px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(30px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.25;\n  overflow-wrap: anywhere;\n}\n.tf-sheet__desc {\n  margin: 8px 0 0;\n  color: var(--tf-muted);\n}\n.tf-sheet__rule {\n  height: 3px;\n  margin: 20px 0 14px;\n  border-top: 1px solid var(--tf-rule);\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-sheet__stats {\n  display: flex;\n  gap: 28px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-sheet__stats div {\n  display: flex;\n  align-items: baseline;\n  gap: 7px;\n}\n.tf-sheet__stats strong {\n  color: var(--tf-ink);\n  font-weight: 500;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n}\n.tf-sheet__note {\n  margin-top: 22px;\n  padding-top: 14px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-sheet__note h2 {\n  margin: 0 0 6px;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(17px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-sheet__note p {\n  margin: 0;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-focus__skeleton {\n  display: block;\n  height: 42px;\n  margin-bottom: 14px;\n}\n.tf-inspector__section-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding-bottom: 6px;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  letter-spacing: 0.1em;\n}\n.tf-inspector .tf-field {\n  margin: 12px 0 0;\n}\n.tf-inspector .tf-field input,\n.tf-inspector .tf-field textarea {\n  background: var(--tf-stone);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-lane-grid {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 8px;\n}\n.tf-lane-grid .tf-field {\n  margin-top: 10px;\n}\n.tf-process-fields--readonly {\n  margin-top: 12px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-process-fields--readonly > div {\n  display: grid;\n  grid-template-columns: 64px minmax(0, 1fr);\n  gap: 10px;\n  padding: 8px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-process-fields--readonly span {\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-process-fields--readonly strong {\n  color: var(--tf-ink);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  font-weight: 400;\n  overflow-wrap: anywhere;\n}\n.tf-inspector__actions {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  margin-top: 16px;\n  padding-top: 14px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-inspector__actions span {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-inspector__back {\n  border: 0;\n  border-bottom: 1px solid currentColor;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 0;\n  font: inherit;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-inspector__back:hover {\n  color: var(--tf-oxblood);\n}\n.tf-selection {\n  padding-top: 2px;\n}\n.tf-selection__title {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n  margin-top: 12px;\n}\n.tf-selection__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-selection__title h2 {\n  margin: 3px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(19px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.35;\n  overflow-wrap: anywhere;\n}\n.tf-selection__kind {\n  flex: none;\n  padding: 2px 7px;\n  border: 1px solid var(--tf-kind-human);\n  color: var(--tf-kind-human);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-selection__kind--agent {\n  border-color: var(--tf-kind-agent);\n  color: var(--tf-kind-agent);\n}\n.tf-selection__kind--wait {\n  border-color: var(--tf-kind-wait);\n  color: var(--tf-kind-wait);\n}\n.tf-selection__kind--auto {\n  border-color: var(--tf-kind-auto);\n  color: var(--tf-kind-auto);\n}\n.tf-kind-picker {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 5px;\n  margin-top: 14px;\n}\n.tf-kind-picker button {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  border: 1px solid var(--tf-rule);\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 5px 8px;\n  font: inherit;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-kind-picker button i {\n  width: 3px;\n  height: 12px;\n  background: var(--tf-kind-human);\n}\n.tf-kind-picker button[data-kind=agent] i {\n  background: var(--tf-kind-agent);\n}\n.tf-kind-picker button[data-kind=wait] i {\n  background: var(--tf-kind-wait);\n}\n.tf-kind-picker button[data-kind=auto] i {\n  background: var(--tf-kind-auto);\n}\n.tf-kind-picker button[aria-pressed=true] {\n  border-color: var(--tf-ink);\n  background: var(--tf-hover);\n  color: var(--tf-ink);\n}\n.tf-kind-picker button:disabled {\n  opacity: 0.5;\n  cursor: default;\n}\n.tf-selection__binding {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 12px;\n  margin-top: 16px;\n  padding: 9px 0;\n  border-top: 1px solid var(--tf-rule);\n  border-bottom: 1px solid var(--tf-rule);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-selection__binding span {\n  color: var(--tf-muted);\n}\n.tf-selection__binding strong {\n  color: var(--tf-ink);\n  font-weight: 400;\n  overflow-wrap: anywhere;\n  text-align: right;\n}\n.tf-selection__delete {\n  width: 100%;\n  margin-top: 16px;\n}\n.tf-sheet__steps {\n  margin-top: 22px;\n  padding-top: 14px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-sheet__steps-head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 12px;\n}\n.tf-sheet__steps-head h2 {\n  margin: 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(17px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-sheet__steps-head span {\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-sheet__steps ol {\n  margin: 10px 0 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-sheet__step {\n  display: flex;\n  gap: 12px;\n  padding: 9px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-sheet__step-kind {\n  flex: none;\n  width: 64px;\n  padding-top: 1px;\n  color: var(--tf-kind-human);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.06em;\n}\n.tf-sheet__step--agent .tf-sheet__step-kind {\n  color: var(--tf-kind-agent);\n}\n.tf-sheet__step--wait .tf-sheet__step-kind {\n  color: var(--tf-kind-wait);\n}\n.tf-sheet__step--auto .tf-sheet__step-kind {\n  color: var(--tf-kind-auto);\n}\n.tf-sheet__step strong {\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-sheet__step p {\n  margin: 2px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-sheet__steps-empty {\n  margin: 10px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-sheet__dirty {\n  margin: 16px 0 0;\n  color: var(--tf-oxblood);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-inspector__section-actions {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.tf-inspector__export {\n  border: 0;\n  border-bottom: 1px solid currentColor;\n  background: transparent;\n  color: var(--tf-oxblood);\n  padding: 0;\n  font: inherit;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  letter-spacing: 0;\n  cursor: pointer;\n}\n.tf-inspector__export:hover {\n  color: var(--tf-ink);\n}\n.tf-inspector__footnote {\n  margin: 12px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-overview-run {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  margin-top: 14px;\n  padding: 8px 0;\n  border-top: 1px solid var(--tf-rule);\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-overview-run > div {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-records h3 {\n  margin: 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(18px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.35;\n}\n.tf-records > p {\n  margin: 6px 0 12px;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-records__head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 10px;\n  padding-bottom: 8px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-records__eyebrow {\n  margin-bottom: 2px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.1em;\n}\n.tf-records__meta {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 10px;\n  padding: 7px 0;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-records__meta .tf-inspector__export {\n  margin-left: auto;\n}\n.tf-records__empty {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 10px;\n  padding: 14px;\n  border: 1px dashed var(--tf-rule-strong);\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-records__note {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-records__error {\n  margin: 8px 0 0;\n  color: var(--tf-run-bad);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-records__section {\n  margin-top: 16px;\n}\n.tf-records__section-head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  padding-bottom: 5px;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-record-steps {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-record-step {\n  padding: 9px 0 10px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-record-step__head {\n  display: grid;\n  grid-template-columns: 24px minmax(0, 1fr) auto;\n  align-items: start;\n  gap: 7px;\n}\n.tf-record-step__index {\n  color: var(--tf-muted);\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  line-height: 1.4;\n}\n.tf-record-step__title {\n  min-width: 0;\n}\n.tf-record-step__title strong {\n  display: block;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.4;\n  overflow-wrap: anywhere;\n}\n.tf-record-step__title span {\n  display: block;\n  margin-top: 1px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-record-logs,\n.tf-record-output {\n  margin: 6px 0 0 31px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-record-logs summary,\n.tf-record-output summary,\n.tf-node-run__output summary {\n  cursor: pointer;\n  width: fit-content;\n}\n.tf-record-logs ol {\n  margin: 4px 0 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-record-logs li {\n  display: grid;\n  grid-template-columns: 52px minmax(0, 1fr);\n  gap: 6px;\n  padding: 2px 0;\n  line-height: 1.45;\n}\n.tf-record-logs li[data-level=error] {\n  color: var(--tf-run-bad);\n}\n.tf-record-logs li[data-level=warn] {\n  color: var(--tf-run-await);\n}\n.tf-record-logs time {\n  color: var(--tf-muted);\n  font-variant-numeric: tabular-nums;\n}\n.tf-record-logs span {\n  overflow-wrap: anywhere;\n}\n.tf-record-output pre,\n.tf-record-input pre,\n.tf-record-list pre,\n.tf-node-run__output pre {\n  max-height: 168px;\n  margin: 4px 0 0;\n  overflow: auto;\n  padding: 7px 8px;\n  border-left: 2px solid var(--tf-rule-strong);\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  font-family:\n    \"Cascadia Code\",\n    \"Consolas\",\n    monospace;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.tf-record-input {\n  margin: 6px 0 0 31px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-record-error {\n  margin: 6px 0 0 31px;\n  color: var(--tf-run-bad);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-record-list {\n  margin: 8px 0 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-record-list li {\n  padding: 7px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-record-list__head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n}\n.tf-record-list__head strong {\n  color: var(--tf-oxblood);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-record-list__head span {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  text-align: right;\n}\n.tf-node-run {\n  margin-top: 16px;\n  padding-top: 12px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-node-run__head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-node-run__logs {\n  margin: 7px 0 0;\n  padding: 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  list-style: none;\n}\n.tf-node-run__logs li {\n  padding: 3px 0;\n  border-bottom: 1px dotted var(--tf-rule);\n  overflow-wrap: anywhere;\n}\n.tf-node-run__logs li[data-level=error] {\n  color: var(--tf-run-bad);\n}\n.tf-node-run__logs li[data-level=warn] {\n  color: var(--tf-run-await);\n}\n.tf-node-run__empty {\n  margin: 6px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-node-run__output {\n  margin-top: 6px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n\n/* src/client/styles/run.css */\n.tf-run {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 26px 22px 72px;\n  background: var(--tf-stone);\n  animation: tf-crossfade 280ms ease-out;\n}\n.tf-run__sheet {\n  width: min(1240px, 100%);\n  margin: 0 auto;\n  padding: 22px 26px 28px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n}\n.tf-run__head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 20px;\n}\n.tf-run__identity {\n  min-width: 0;\n}\n.tf-run__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.16em;\n}\n.tf-run__identity h1 {\n  margin: 6px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    \"Noto Serif CJK SC\",\n    serif;\n  font-size: calc(30px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.22;\n  letter-spacing: 0.02em;\n  overflow-wrap: anywhere;\n}\n.tf-run__identity p {\n  margin: 6px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-run__head-side {\n  flex: none;\n  display: flex;\n  flex-direction: column;\n  align-items: flex-end;\n  gap: 9px;\n}\n.tf-run__back {\n  border: 0;\n  border-bottom: 1px solid currentColor;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 0;\n  font: inherit;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-run__back:hover {\n  color: var(--tf-oxblood);\n}\n.tf-run__idle-stamp {\n  padding: 7px 12px;\n  border: 1px dashed var(--tf-rule-strong);\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-run__error {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  margin-top: 14px;\n  padding: 9px 12px;\n  border-left: 2px solid var(--tf-run-bad);\n  background: color-mix(in srgb, var(--tf-run-bad) 6%, var(--tf-paper));\n  color: var(--tf-run-bad);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-run__banner {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: baseline;\n  gap: 10px;\n  margin-top: 10px;\n  padding: 8px 12px;\n  border-left: 2px solid var(--tf-rule-strong);\n  background: var(--tf-stone);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-run__banner span {\n  overflow-wrap: anywhere;\n}\n.tf-run__banner strong {\n  flex: none;\n  font-weight: 500;\n}\n.tf-run__banner span {\n  color: var(--tf-muted);\n}\n.tf-run__banner--failed {\n  border-left-color: var(--tf-run-bad);\n  color: var(--tf-run-bad);\n}\n.tf-run__banner--interrupted {\n  border-left-color: var(--tf-run-bad);\n  border-left-style: dashed;\n  color: var(--tf-run-bad);\n}\n.tf-run__banner--cancelled {\n  color: var(--tf-muted);\n}\n.tf-run__stale,\n.tf-run__newer {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  margin-top: 10px;\n  padding: 8px 12px;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-run__stale {\n  border-left: 2px solid var(--tf-run-await);\n  background: color-mix(in srgb, var(--tf-run-await) 6%, var(--tf-paper));\n  color: var(--tf-run-await);\n}\n.tf-run__newer {\n  border-left: 2px solid var(--tf-run);\n  background: color-mix(in srgb, var(--tf-run) 5%, var(--tf-paper));\n  color: var(--tf-ink);\n}\n.tf-run__stale .tf-button,\n.tf-run__newer .tf-button {\n  margin-left: auto;\n}\n.tf-run__ended {\n  margin-left: auto;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-run__summary {\n  display: flex;\n  align-items: center;\n  gap: 16px;\n  margin-top: 18px;\n  padding-top: 8px;\n  border-top: 3px double var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-run__progress-label {\n  color: var(--tf-ink);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-run__elapsed {\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-run__live {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  margin-left: auto;\n}\n.tf-run__live i {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--tf-run-ok);\n}\n.tf-run__live[data-state=connecting] i {\n  background: var(--tf-run);\n  animation: tf-run-pulse 1.4s ease-in-out infinite;\n}\n.tf-run__live[data-state=offline] i {\n  background: var(--tf-run-bad);\n}\n.tf-run__progress {\n  height: 2px;\n  margin-top: 8px;\n  overflow: hidden;\n  background: var(--tf-rule);\n}\n.tf-run__progress span {\n  display: block;\n  height: 100%;\n  background: var(--tf-run);\n  transition: width 500ms cubic-bezier(0.2, 0.8, 0.2, 1);\n}\n.tf-run-rail {\n  position: relative;\n  display: flex;\n  margin-top: 18px;\n  padding: 4px 0 6px;\n  overflow-x: auto;\n  scrollbar-width: thin;\n}\n.tf-run-rail__line {\n  position: absolute;\n  top: 31px;\n  right: 0;\n  left: 0;\n  height: 1px;\n  background: var(--tf-rule);\n  transform-origin: left center;\n  animation: tf-rail-draw 520ms ease-out both;\n}\n.tf-run-rail__step {\n  position: relative;\n  flex: 1 0 108px;\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 0 12px 0 0;\n  text-align: left;\n  font: inherit;\n  cursor: pointer;\n}\n.tf-run-rail__index {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-run-rail__dot {\n  width: 13px;\n  height: 13px;\n  margin: 6px 0 8px;\n  display: grid;\n  place-items: center;\n  border: 1px solid var(--tf-rule-strong);\n  border-radius: 50%;\n  background: var(--tf-paper);\n}\n.tf-run-rail__dot i {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--tf-rule-strong);\n}\n.tf-run-rail__label {\n  max-width: 100%;\n  overflow: hidden;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.35;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-run-rail__step:hover .tf-run-rail__label,\n.tf-run-rail__step[data-picked=true] .tf-run-rail__label {\n  color: var(--tf-ink);\n}\n.tf-run-rail__step[data-picked=true] .tf-run-rail__label {\n  border-bottom: 1px solid var(--tf-oxblood);\n}\n.tf-run-rail__step[data-status=running] .tf-run-rail__dot {\n  border-color: var(--tf-run);\n}\n.tf-run-rail__step[data-status=running] .tf-run-rail__dot i {\n  background: var(--tf-run);\n  animation: tf-run-pulse 1.4s ease-in-out infinite;\n}\n.tf-run-rail__step[data-status=awaiting-input] .tf-run-rail__dot {\n  border-color: var(--tf-run-await);\n}\n.tf-run-rail__step[data-status=awaiting-input] .tf-run-rail__dot i {\n  background: var(--tf-run-await);\n}\n.tf-run-rail__step[data-status=succeeded] .tf-run-rail__dot {\n  border-color: var(--tf-run-ok);\n  background: var(--tf-run-ok);\n}\n.tf-run-rail__step[data-status=succeeded] .tf-run-rail__dot i {\n  background: var(--tf-paper);\n}\n.tf-run-rail__step[data-status=failed] .tf-run-rail__dot {\n  border-color: var(--tf-run-bad);\n  background: var(--tf-run-bad);\n}\n.tf-run-rail__step[data-status=failed] .tf-run-rail__dot i {\n  background: var(--tf-paper);\n}\n.tf-run-rail__step[data-status=skipped] .tf-run-rail__dot {\n  border-style: dashed;\n}\n.tf-run-rail__step[data-current=true] .tf-run-rail__index,\n.tf-run-rail__step[data-current=true] .tf-run-rail__label {\n  color: var(--tf-ink);\n}\n.tf-run-rail__step[data-current=true] .tf-run-rail__dot {\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tf-run) 14%, transparent);\n}\n.tf-run__body {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) 286px;\n  gap: 26px;\n  margin-top: 18px;\n}\n.tf-run-main {\n  min-width: 0;\n  padding-top: 4px;\n}\n.tf-run-main__head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 14px;\n}\n.tf-run-main__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-run-main__head h2 {\n  margin: 4px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    \"Noto Serif CJK SC\",\n    serif;\n  font-size: calc(24px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.3;\n  overflow-wrap: anywhere;\n}\n.tf-run-main__status {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n.tf-run-main__follow {\n  border: 0;\n  border-bottom: 1px solid currentColor;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 0;\n  font: inherit;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-run-main__follow:hover {\n  color: var(--tf-oxblood);\n}\n.tf-run-main__meta {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px;\n  margin-top: 9px;\n  padding: 6px 0;\n  border-top: 1px solid var(--tf-rule);\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-run-main__phase {\n  margin-top: 10px;\n  color: var(--tf-run);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  letter-spacing: 0.06em;\n}\n.tf-run-main__desc {\n  margin: 12px 0 0;\n  color: var(--tf-ink);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.tf-run-main__requirement {\n  margin-top: 12px;\n  padding: 9px 11px;\n  border-left: 2px solid var(--tf-rule-strong);\n  background: var(--tf-stone);\n}\n.tf-run-main__requirement span {\n  display: block;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-run-main__requirement p {\n  margin: 4px 0 0;\n  color: var(--tf-ink);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.tf-run-main__note,\n.tf-run-main__prompt {\n  margin: 10px 0 0;\n  padding: 8px 10px;\n  border-left: 2px solid var(--tf-rule-strong);\n  background: var(--tf-stone);\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-run-main__prompt {\n  border-left-color: var(--tf-run-await);\n}\n.tf-run-main__failure {\n  margin: 10px 0 0;\n  padding: 8px 10px;\n  border-left: 2px solid var(--tf-run-bad);\n  background: color-mix(in srgb, var(--tf-run-bad) 6%, var(--tf-paper));\n  color: var(--tf-run-bad);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-run-form {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n  margin-top: 16px;\n  padding: 12px 14px;\n  border: 1px solid var(--tf-run-await);\n  background: color-mix(in srgb, var(--tf-run-await) 4%, var(--tf-paper));\n}\n.tf-run-form label {\n  color: var(--tf-run-await);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.1em;\n}\n.tf-run-form textarea {\n  width: 100%;\n  min-height: 74px;\n  resize: vertical;\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  padding: 8px 9px;\n  font: inherit;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  line-height: 1.55;\n}\n.tf-run-form textarea::placeholder {\n  color: var(--tf-muted);\n}\n.tf-run-form__actions {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n}\n.tf-run-form__actions span {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-run-logs {\n  margin-top: 18px;\n}\n.tf-run-logs__head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  padding-bottom: 5px;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.1em;\n}\n.tf-run-logs ol {\n  max-height: 260px;\n  margin: 0;\n  padding: 0;\n  overflow-y: auto;\n  scroll-behavior: smooth;\n  list-style: none;\n}\n.tf-run-logs li {\n  display: grid;\n  grid-template-columns: 58px minmax(0, 1fr);\n  gap: 9px;\n  padding: 4px 0;\n  border-bottom: 1px dotted var(--tf-rule);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  animation: tf-log-in 180ms ease-out both;\n}\n.tf-run-logs time {\n  padding-top: 2px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  font-variant-numeric: tabular-nums;\n}\n.tf-run-logs li span {\n  overflow-wrap: anywhere;\n}\n.tf-run-logs li[data-level=warn] span {\n  color: var(--tf-run-await);\n}\n.tf-run-logs li[data-level=error] span {\n  color: var(--tf-run-bad);\n}\n.tf-run-logs__empty {\n  margin: 8px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-run-records {\n  margin-top: 14px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-run-records details {\n  padding: 7px 0;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-run-records summary {\n  cursor: pointer;\n  width: fit-content;\n}\n.tf-run-records pre {\n  max-height: 168px;\n  margin: 5px 0 0;\n  overflow: auto;\n  padding: 7px 8px;\n  border-left: 2px solid var(--tf-rule-strong);\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  font-family:\n    \"Cascadia Code\",\n    \"Consolas\",\n    monospace;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.tf-run-main__done {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  margin-top: 16px;\n  padding: 12px 14px;\n  border: 1px solid var(--tf-run-ok);\n  background: color-mix(in srgb, var(--tf-run-ok) 5%, var(--tf-paper));\n  color: var(--tf-run-ok);\n}\n.tf-run-main__done strong {\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(17px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-run-main__done span {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-run-main__empty {\n  margin: 0;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n}\n.tf-run-side {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  padding: 4px 0 0 22px;\n  border-left: 1px solid var(--tf-rule);\n}\n.tf-run-stats {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  margin: 0;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-run-stats div {\n  padding: 8px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-run-stats div:nth-child(odd) {\n  border-right: 1px solid var(--tf-rule);\n}\n.tf-run-stats div:nth-child(even) {\n  padding-left: 12px;\n}\n.tf-run-stats dt {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-run-stats dd {\n  margin: 2px 0 0;\n  color: var(--tf-ink);\n  font-size: calc(16px * var(--tf-font-scale, 1));\n  font-weight: 400;\n  line-height: 1.3;\n}\n.tf-run-history__head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  padding-bottom: 5px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-run-history__head h2 {\n  margin: 0;\n  color: var(--tf-ink);\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(15px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-run-history__head span {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-run-history ul {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-run-history__item {\n  width: 100%;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) auto;\n  gap: 3px 8px;\n  border: 0;\n  border-bottom: 1px solid var(--tf-rule);\n  background: transparent;\n  padding: 7px 0;\n  text-align: left;\n  font: inherit;\n  cursor: pointer;\n}\n.tf-run-history__item .tf-run-pill {\n  grid-column: 1;\n  width: fit-content;\n}\n.tf-run-history__when {\n  grid-column: 1;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-run-history__count {\n  grid-row: 1 / 3;\n  grid-column: 2;\n  align-self: center;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-run-history__item:hover,\n.tf-run-history__item[data-active=true] {\n  background: var(--tf-hover);\n}\n.tf-run-history__empty {\n  margin: 8px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-run__dirty {\n  margin: 12px 0 0;\n  color: var(--tf-oxblood);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-run__body--start {\n  align-items: start;\n}\n.tf-run-start {\n  padding-top: 6px;\n}\n.tf-run-start__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.14em;\n}\n.tf-run-start h2 {\n  margin: 4px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    \"Noto Serif CJK SC\",\n    serif;\n  font-size: calc(26px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.3;\n}\n.tf-run-start > p {\n  max-width: 56ch;\n  margin: 8px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-run-start__meta {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 24px;\n  margin: 18px 0 0;\n  padding: 10px 0;\n  border-top: 3px double var(--tf-rule);\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-run-start__meta div {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n.tf-run-start__meta dt {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-run-start__meta dd {\n  margin: 0;\n  color: var(--tf-ink);\n  font-size: calc(13px * var(--tf-font-scale, 1));\n}\n.tf-run-start__button {\n  position: relative;\n  margin-top: 18px;\n  overflow: hidden;\n  border: 1px solid var(--tf-oxblood);\n  background: var(--tf-oxblood);\n  color: var(--tf-on-accent);\n  padding: 11px 24px;\n  font: inherit;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n  cursor: pointer;\n}\n.tf-run-start__button::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background:\n    linear-gradient(\n      110deg,\n      transparent 20%,\n      rgba(255, 255, 255, 0.2) 45%,\n      transparent 70%);\n  transform: translateX(-120%);\n  animation: tf-start-sheen 2.8s ease-in-out infinite;\n}\n.tf-run-start__button:hover {\n  filter: brightness(1.06);\n}\n.tf-run-start__button:disabled {\n  opacity: 0.5;\n  cursor: default;\n}\n.tf-run__loading {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  padding-top: 12px;\n}\n.tf-run__loading span {\n  height: 42px;\n}\n@keyframes tf-rail-draw {\n  from {\n    transform: scaleX(0);\n  }\n  to {\n    transform: scaleX(1);\n  }\n}\n@keyframes tf-log-in {\n  from {\n    opacity: 0;\n    transform: translateY(3px);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n@keyframes tf-start-sheen {\n  0%, 52% {\n    transform: translateX(-120%);\n  }\n  82%, 100% {\n    transform: translateX(120%);\n  }\n}\n@container tf (max-width: 980px) {\n  .tf-run__body {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .tf-run-side {\n    padding: 16px 0 0;\n    border-top: 1px solid var(--tf-rule);\n    border-left: 0;\n  }\n}\n@container tf (max-width: 640px) {\n  .tf-run {\n    padding: 14px 10px 48px;\n  }\n  .tf-run__sheet {\n    padding: 16px 14px 22px;\n  }\n  .tf-run__head {\n    flex-direction: column;\n  }\n  .tf-run__head-side {\n    flex-direction: row;\n    align-items: center;\n  }\n  .tf-run-rail__step {\n    flex-basis: 92px;\n  }\n  .tf-run-main__head {\n    flex-direction: column;\n  }\n}\n\n/* src/client/styles/presets.css */\n.tf-preset-settings__head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 10px;\n}\n.tf-preset-settings__head h3 {\n  margin: 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(18px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.35;\n}\n.tf-preset-settings__head p {\n  margin: 5px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.55;\n}\n.tf-preset-settings__pending {\n  flex: none;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-preset-settings__list {\n  margin-top: 12px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-preset-setting {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 14px;\n  padding: 9px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-preset-setting__copy {\n  min-width: 0;\n}\n.tf-preset-setting__name {\n  color: var(--tf-ink);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  line-height: 1.4;\n}\n.tf-preset-setting__desc {\n  margin-top: 2px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-preset-settings__note {\n  margin: 10px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-preset-settings__error {\n  margin: 8px 0 0;\n  color: var(--tf-run-bad);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-switch {\n  position: relative;\n  flex: none;\n  width: 34px;\n  height: 18px;\n  margin-top: 2px;\n  padding: 0;\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-stone);\n  cursor: pointer;\n}\n.tf-switch span {\n  position: absolute;\n  top: 2px;\n  left: 2px;\n  width: 12px;\n  height: 12px;\n  background: var(--tf-rule-strong);\n  transition: transform 160ms ease, background-color 160ms ease;\n}\n.tf-switch[data-on=true] {\n  border-color: var(--tf-oxblood);\n  background: var(--tf-oxblood);\n}\n.tf-switch[data-on=true] span {\n  transform: translateX(16px);\n  background: var(--tf-switch-knob);\n}\n.tf-switch:disabled {\n  opacity: 0.5;\n  cursor: default;\n}\n.tf-preset-settings--compact {\n  margin-top: 2px;\n}\n.tf-preset-settings--compact .tf-preset-settings__head {\n  align-items: baseline;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-preset-settings--compact .tf-preset-setting {\n  align-items: center;\n  padding: 6px 0;\n}\n.tf-preset-settings--compact .tf-preset-setting__name {\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-preset-coverage {\n  margin-top: 16px;\n}\n.tf-preset-coverage__head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  padding-bottom: 5px;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-preset-coverage ul {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-preset-coverage li {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 6px 0;\n  border-bottom: 1px solid var(--tf-rule);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-preset-coverage small {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-step-presets {\n  margin-top: 16px;\n  padding-top: 12px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-step-presets__head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n}\n.tf-step-presets__head small {\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0;\n}\n.tf-step-preset {\n  display: grid;\n  grid-template-columns: 46px minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-step-preset__name {\n  color: var(--tf-ink);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-step-preset select {\n  min-width: 0;\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  padding: 4px 6px;\n  font: inherit;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-step-preset small {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-step-preset small[data-on=true] {\n  color: var(--tf-moss);\n}\n.tf-preset-form {\n  margin-top: 10px;\n  padding: 12px;\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-paper);\n}\n.tf-preset-form__head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding-bottom: 7px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-preset-form__head strong {\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(15px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-preset-form__close {\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 0 2px;\n  font-size: calc(16px * var(--tf-font-scale, 1));\n  line-height: 1;\n  cursor: pointer;\n}\n.tf-preset-form__grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 8px 12px;\n  margin-top: 10px;\n}\n.tf-preset-field {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n}\n.tf-preset-field span {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-preset-field span b {\n  color: var(--tf-oxblood);\n  font-weight: 500;\n}\n.tf-preset-field input,\n.tf-preset-field select,\n.tf-preset-field textarea {\n  width: 100%;\n  min-width: 0;\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  padding: 6px 8px;\n  font: inherit;\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n}\n.tf-preset-field textarea {\n  resize: vertical;\n}\n.tf-preset-field input[type=file] {\n  padding: 5px;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-preset-field small {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n}\n.tf-preset-field--wide,\n.tf-preset-documents,\n.tf-preset-files {\n  grid-column: 1 / -1;\n}\n.tf-preset-documents {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px 16px;\n  padding: 4px 0;\n}\n.tf-preset-check {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--tf-ink);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n}\n.tf-preset-check input {\n  accent-color: var(--tf-oxblood);\n}\n.tf-preset-files {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-preset-files li {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 5px 0;\n  border-bottom: 1px dotted var(--tf-rule);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-preset-files small {\n  color: var(--tf-muted);\n}\n.tf-preset-files button {\n  margin-left: auto;\n  border: 0;\n  border-bottom: 1px solid currentColor;\n  background: transparent;\n  color: var(--tf-oxblood);\n  padding: 0;\n  font: inherit;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-preset-form__error {\n  margin: 8px 0 0;\n  color: var(--tf-run-bad);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-preset-form__actions {\n  display: flex;\n  justify-content: flex-end;\n  gap: 6px;\n  margin-top: 10px;\n  padding-top: 8px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-preset-record {\n  padding: 9px 0;\n}\n.tf-preset-record__lead {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 10px;\n}\n.tf-preset-record__lead strong {\n  color: var(--tf-ink);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  overflow-wrap: anywhere;\n}\n.tf-preset-record__price {\n  flex: none;\n  color: var(--tf-oxblood);\n  font-size: calc(13px * var(--tf-font-scale, 1));\n}\n.tf-preset-record__tag {\n  flex: none;\n  padding: 1px 6px;\n  border: 1px solid var(--tf-rule-strong);\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-preset-record__time {\n  flex: none;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-preset-record__grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 3px 12px;\n  margin: 7px 0 0;\n}\n.tf-preset-record__grid > div {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  border-bottom: 1px dotted var(--tf-rule);\n  padding: 2px 0;\n}\n.tf-preset-record__grid dt {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-preset-record__grid dd {\n  margin: 0;\n  color: var(--tf-ink);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  text-align: right;\n  overflow-wrap: anywhere;\n}\n.tf-preset-record__grid dd.is-expired {\n  color: var(--tf-run-bad);\n}\n.tf-preset-record__note {\n  margin: 6px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  overflow-wrap: anywhere;\n}\n.tf-preset-record__files {\n  margin: 6px 0 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-preset-record__files li {\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n  padding: 3px 0;\n  border-bottom: 1px dotted var(--tf-rule);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-preset-record__files a {\n  color: var(--tf-steel);\n  overflow-wrap: anywhere;\n}\n.tf-preset-record__files small {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-preset-checklist {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 3px 12px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-preset-checklist li {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-preset-checklist li span {\n  color: var(--tf-rule-strong);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-preset-checklist li[data-checked=true] {\n  color: var(--tf-ink);\n}\n.tf-preset-checklist li[data-checked=true] span {\n  color: var(--tf-moss);\n}\n.tf-preset-record__raw {\n  margin: 0;\n  padding: 7px 8px;\n  border-left: 2px solid var(--tf-rule-strong);\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  font-family:\n    \"Cascadia Code\",\n    \"Consolas\",\n    monospace;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.tf-run-presets {\n  margin-top: 18px;\n  padding-top: 12px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-run-presets__head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  padding-bottom: 5px;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  letter-spacing: 0.1em;\n}\n.tf-run-presets__empty {\n  margin: 8px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-run-presets__rows {\n  margin-top: 4px;\n}\n.tf-run-preset {\n  padding: 6px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-run-preset__row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.tf-run-preset__row strong {\n  display: block;\n  color: var(--tf-ink);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-run-preset__row small {\n  display: block;\n  margin-top: 1px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-run-presets__records {\n  margin-top: 8px;\n}\n.tf-run-preset-record,\n.tf-preset-record-list details {\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-run-preset-record summary,\n.tf-preset-record-list summary {\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n  padding: 6px 0;\n  cursor: pointer;\n}\n.tf-run-preset-record summary span,\n.tf-preset-record-list summary span {\n  color: var(--tf-ink);\n}\n.tf-run-preset-record summary small,\n.tf-preset-record-list summary small {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-run-preset-record summary small:first-of-type,\n.tf-preset-record-list summary small:first-of-type {\n  margin-left: auto;\n}\n.tf-preset-record-list {\n  margin-top: 4px;\n}\n.tf-quote-table-wrap {\n  margin-top: 8px;\n  overflow-x: auto;\n}\n.tf-quote-table {\n  width: 100%;\n  min-width: 560px;\n  border-collapse: collapse;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n}\n.tf-quote-table th {\n  padding: 4px 6px;\n  border-bottom: 1px solid var(--tf-rule-strong);\n  color: var(--tf-muted);\n  font-weight: 400;\n  text-align: left;\n  white-space: nowrap;\n}\n.tf-quote-table td {\n  padding: 5px 6px;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-ink);\n  vertical-align: top;\n  overflow-wrap: anywhere;\n}\n.tf-quote-table td small {\n  display: block;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n}\n.tf-quote-table__price {\n  color: var(--tf-oxblood) !important;\n  white-space: nowrap;\n}\n.tf-quote-table td.is-expired {\n  color: var(--tf-run-bad);\n}\n.tf-run__preset-note {\n  margin: 8px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n@container tf (max-width: 640px) {\n  .tf-preset-form__grid,\n  .tf-preset-record__grid,\n  .tf-preset-checklist {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .tf-step-preset {\n    grid-template-columns: 42px minmax(0, 1fr);\n  }\n  .tf-step-preset small {\n    display: none;\n  }\n}\n\n/* src/client/styles/discovery.css */\n.tf-capability-panel {\n  padding-bottom: 20px;\n}\n.tf-capability-panel__head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n}\n.tf-capability-panel__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.14em;\n}\n.tf-capability-panel__head h3 {\n  margin: 3px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(18px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.35;\n}\n.tf-capability-panel__ladder {\n  flex: none;\n  max-width: 140px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  text-align: right;\n}\n.tf-capability-panel .tf-field {\n  margin-top: 14px;\n}\n.tf-capability-panel .tf-field textarea {\n  min-height: 86px;\n  resize: vertical;\n}\n.tf-capability-panel__controls {\n  display: flex;\n  align-items: flex-end;\n  gap: 8px;\n  margin-top: 10px;\n}\n.tf-capability-store-step {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n}\n.tf-capability-store-step span {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-capability-store-step select {\n  min-width: 0;\n  width: 100%;\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  padding: 6px;\n  font: inherit;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-capability-panel__error {\n  margin: 8px 0 0;\n  color: var(--tf-run-bad);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-capability-panel__empty {\n  margin-top: 16px;\n  padding: 12px;\n  border: 1px dashed var(--tf-rule-strong);\n  background: var(--tf-paper);\n}\n.tf-capability-panel__empty p {\n  margin: 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.65;\n}\n.tf-capability-panel__empty-note {\n  margin-top: 8px !important;\n  color: var(--tf-ink) !important;\n}\n.tf-capability-panel__hint {\n  margin: 8px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.55;\n}\n.tf-capability-result {\n  margin-top: 16px;\n  padding-top: 11px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-capability-result__head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n}\n.tf-capability-result__intent {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-capability-result__llm {\n  border: 1px solid var(--tf-rule-strong);\n  padding: 1px 6px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  text-align: right;\n}\n.tf-capability-result__llm--ok {\n  border-color: var(--tf-moss);\n  color: var(--tf-moss);\n}\n.tf-capability-result__llm--fallback {\n  border-color: var(--tf-kind-wait);\n  color: var(--tf-kind-wait);\n}\n.tf-capability-result__llm--unavailable {\n  border-color: var(--tf-rule-strong);\n  color: var(--tf-muted);\n}\n.tf-capability-result__text {\n  margin: 7px 0 0;\n  color: var(--tf-ink);\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(14px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-capability-result__message {\n  margin: 5px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  overflow-wrap: anywhere;\n}\n.tf-capability-keywords {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px;\n  margin-top: 8px;\n}\n.tf-capability-keywords span {\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n  color: var(--tf-muted);\n  padding: 1px 6px;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-capability-constraints {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 3px 12px;\n  margin: 9px 0 0;\n}\n.tf-capability-constraints > div {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  border-bottom: 1px dotted var(--tf-rule);\n  padding: 2px 0;\n}\n.tf-capability-constraints dt {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-capability-constraints dd {\n  margin: 0;\n  color: var(--tf-ink);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  text-align: right;\n  overflow-wrap: anywhere;\n}\n.tf-capability-sources {\n  margin-top: 9px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-capability-sources summary {\n  cursor: pointer;\n}\n.tf-capability-sources ul {\n  margin: 5px 0 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-capability-sources li {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: baseline;\n  gap: 4px 8px;\n  padding: 3px 0;\n  border-bottom: 1px dotted var(--tf-rule);\n}\n.tf-capability-sources li span {\n  color: var(--tf-ink);\n}\n.tf-capability-sources li small {\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n}\n.tf-capability-sources li[data-status=error] small {\n  color: var(--tf-run-bad);\n}\n.tf-capability-sources li em {\n  flex-basis: 100%;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  font-style: normal;\n  line-height: 1.45;\n}\n.tf-capability-list,\n.tf-capability-bound {\n  margin-top: 18px;\n}\n.tf-capability-list__head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  padding-bottom: 5px;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-capability-list ul,\n.tf-capability-bound ul {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-capability {\n  padding: 9px 0 10px 9px;\n  border-bottom: 1px solid var(--tf-rule);\n  border-left: 2px solid var(--tf-rule-strong);\n}\n.tf-capability[data-source=tool] {\n  border-left-color: var(--tf-steel);\n}\n.tf-capability[data-source=skill] {\n  border-left-color: var(--tf-moss);\n}\n.tf-capability[data-source=plugin] {\n  border-left-color: var(--tf-oxblood);\n}\n.tf-capability[data-source=market] {\n  border-left-color: var(--tf-kind-wait);\n}\n.tf-capability[data-source=model],\n.tf-capability[data-source=human] {\n  border-left-color: var(--tf-rule-strong);\n}\n.tf-capability__head {\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n  min-width: 0;\n}\n.tf-capability__source {\n  flex: none;\n  border: 1px solid currentColor;\n  padding: 0 4px;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-capability[data-source=tool] .tf-capability__source {\n  color: var(--tf-steel);\n}\n.tf-capability[data-source=skill] .tf-capability__source {\n  color: var(--tf-moss);\n}\n.tf-capability[data-source=plugin] .tf-capability__source {\n  color: var(--tf-oxblood);\n}\n.tf-capability[data-source=market] .tf-capability__source {\n  color: var(--tf-kind-wait);\n}\n.tf-capability__head strong {\n  min-width: 0;\n  color: var(--tf-ink);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  overflow-wrap: anywhere;\n}\n.tf-capability__unresolved {\n  flex: none;\n  margin-left: auto;\n  color: var(--tf-oxblood);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n}\n.tf-capability__reason {\n  margin: 4px 0 0;\n  color: var(--tf-ink);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-capability__description {\n  display: -webkit-box;\n  margin: 2px 0 0;\n  overflow: hidden;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 2;\n}\n.tf-capability__actions {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  margin-top: 6px;\n}\n.tf-capability__target {\n  flex: 1;\n  min-width: 80px;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  overflow-wrap: anywhere;\n}\n.tf-capability__link {\n  border: 0;\n  border-bottom: 1px solid currentColor;\n  background: transparent;\n  color: var(--tf-oxblood);\n  padding: 0;\n  font: inherit;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-capability__link:disabled {\n  opacity: 0.5;\n  cursor: default;\n}\n.tf-capability-bound__row {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 8px 0;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-capability-bound__row div {\n  min-width: 0;\n}\n.tf-capability-bound__row strong {\n  display: block;\n  color: var(--tf-ink);\n  font-size: calc(11px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-capability-bound__row span {\n  display: block;\n  margin-top: 1px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  overflow-wrap: anywhere;\n}\n.tf-selection__binding {\n  flex-wrap: wrap;\n  align-items: flex-start;\n}\n.tf-selection__binding strong {\n  flex: 1;\n  text-align: left;\n}\n.tf-selection__binding small {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-selection__binding p {\n  flex-basis: 100%;\n  margin: 4px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-selection__binding .tf-selection__binding-hint {\n  flex-basis: 100%;\n  margin-top: 3px;\n  color: var(--tf-rule-strong);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n}\n@container tf (max-width: 640px) {\n  .tf-capability-constraints {\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .tf-capability-panel__head {\n    flex-direction: column;\n    gap: 4px;\n  }\n  .tf-capability-panel__ladder {\n    max-width: none;\n    text-align: left;\n  }\n}\n\n/* src/client/styles/map.css */\n.tf-page {\n  position: relative;\n}\n.tf-workspace {\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n}\n.tf-workspace > .tf-canvas {\n  flex: 1;\n  min-width: 0;\n}\n.tf-workspace--map {\n  display: grid;\n  grid-template-columns: minmax(0, 59fr) minmax(0, 41fr);\n}\n.tf-map {\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n}\n.tf-map--split {\n  height: 100%;\n  border-left: 1px solid var(--tf-rule);\n  animation: tf-crossfade 220ms ease-out;\n}\n.tf-map--full {\n  position: absolute;\n  inset: 0;\n  z-index: 60;\n  background: var(--tf-stone);\n  animation: tf-crossfade 220ms ease-out;\n}\n.tf-map__head {\n  flex: none;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 9px 13px;\n  border-bottom: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n}\n.tf-map__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-map__head strong {\n  display: block;\n  margin-top: 2px;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(16px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.3;\n}\n.tf-map__actions {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex: none;\n}\n.tf-map__notice {\n  max-width: 180px;\n  color: var(--tf-run-bad);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.4;\n  text-align: right;\n}\n.tf-map__body {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n}\n.tf-map__canvas {\n  position: absolute;\n  inset: 0;\n}\n.tf-map__canvas[data-fallback=true] {\n  visibility: hidden;\n}\n.tf-map__fallback {\n  position: absolute;\n  inset: 0;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 14px;\n  overflow: auto;\n  padding: 18px;\n  background: var(--tf-stone);\n}\n.tf-map__fallback .tf-route {\n  width: min(520px, 100%);\n  margin: 0;\n}\n.tf-map__fallback > div {\n  max-width: 420px;\n  text-align: center;\n}\n.tf-map__fallback strong {\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(17px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-map__fallback p {\n  margin: 5px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-map__foot {\n  flex: none;\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 5px 12px;\n  border-top: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  letter-spacing: 0.03em;\n}\n.tf-map__port,\n.tf-map__ref {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  pointer-events: none;\n  white-space: nowrap;\n}\n.tf-map__port {\n  position: relative;\n}\n.tf-map__port--destination {\n  flex-direction: row-reverse;\n}\n.tf-map__port-dot {\n  position: relative;\n  z-index: 1;\n  width: 8px;\n  height: 8px;\n  border: 2px solid var(--tf-paper);\n  border-radius: 50%;\n  background: var(--tf-steel);\n  box-shadow: 0 0 0 1px var(--tf-rule-strong);\n}\n.tf-map__port--destination .tf-map__port-dot {\n  background: var(--tf-moss);\n}\n.tf-map__port-halo {\n  position: absolute;\n  top: 50%;\n  left: 0;\n  width: 10px;\n  height: 10px;\n  margin-top: -5px;\n  border-radius: 50%;\n  background: var(--tf-steel);\n  opacity: 0.28;\n  animation: tf-map-pulse 2.6s ease-out infinite;\n}\n.tf-map__port--destination .tf-map__port-halo {\n  background: var(--tf-moss);\n}\n.tf-map__port-label {\n  display: inline-block;\n  padding: 1px 4px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  font-family:\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    sans-serif;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n}\n.tf-map__ref {\n  opacity: 0.72;\n}\n.tf-map__ref .tf-map__port-dot {\n  width: 5px;\n  height: 5px;\n  border-width: 1px;\n  background: var(--tf-muted);\n  box-shadow: none;\n}\n.tf-map__ref .tf-map__port-label {\n  border-color: transparent;\n  background: transparent;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-map__vessel {\n  width: 10px;\n  height: 10px;\n  border: 2px solid var(--tf-paper);\n  border-radius: 50%;\n  background: var(--tf-oxblood);\n  box-shadow: 0 0 0 4px var(--tf-focus);\n}\n@keyframes tf-map-pulse {\n  0% {\n    transform: scale(0.7);\n    opacity: 0.35;\n  }\n  75% {\n    transform: scale(2.4);\n    opacity: 0;\n  }\n  100% {\n    transform: scale(2.4);\n    opacity: 0;\n  }\n}\n.tf-map .maplibregl-ctrl-group {\n  border: 1px solid var(--tf-rule-strong);\n  border-radius: 0;\n  background: var(--tf-paper);\n  box-shadow: none;\n}\n.tf-map .maplibregl-ctrl-group button {\n  width: 27px;\n  height: 27px;\n  background: transparent;\n}\n.tf-map .maplibregl-ctrl-group button + button {\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-map .maplibregl-ctrl-group button:hover {\n  background: var(--tf-hover);\n}\n.tf-page--dark .tf-map .maplibregl-ctrl-icon {\n  filter: invert(1) grayscale(1);\n}\n.tf-map .maplibregl-ctrl-attrib {\n  background: var(--tf-paper);\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-map .maplibregl-ctrl-attrib a {\n  color: var(--tf-steel);\n}\n.tf-map .maplibregl-canvas:focus-visible {\n  outline: 2px solid var(--tf-focus);\n  outline-offset: -2px;\n}\n@container tf (max-width: 1180px) {\n  .tf-workspace--map {\n    grid-template-columns: minmax(0, 55fr) minmax(0, 45fr);\n  }\n}\n@container tf (max-width: 900px) {\n  .tf-map--split {\n    position: absolute;\n    inset: 0;\n    z-index: 20;\n    border-left: 0;\n  }\n  .tf-workspace--map {\n    position: relative;\n    display: flex;\n  }\n  .tf-map__head {\n    padding: 8px 10px;\n  }\n  .tf-map__notice {\n    display: none;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .tf-map__port-halo {\n    animation: none;\n    opacity: 0.18;\n  }\n}\n\n/* src/client/styles/tracking.css */\n.tf-tracking__head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 10px;\n}\n.tf-tracking__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.14em;\n}\n.tf-tracking__head h3 {\n  margin: 3px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(18px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.35;\n}\n.tf-tracking__badge {\n  flex: none;\n  border: 1px solid var(--tf-rule-strong);\n  padding: 1px 6px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-tracking__badge.is-on {\n  border-color: var(--tf-moss);\n  color: var(--tf-moss);\n}\n.tf-tracking__intro {\n  margin: 10px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-tracking__notice {\n  margin-top: 10px;\n  padding: 8px 9px;\n  border-left: 2px solid var(--tf-kind-wait);\n  background: var(--tf-paper);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.55;\n}\n.tf-tracking__form {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 8px 10px;\n  margin-top: 14px;\n  padding-top: 12px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-tracking__field {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n}\n.tf-tracking__field span {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-tracking__field input {\n  width: 100%;\n  min-width: 0;\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  padding: 5px 7px;\n  font: inherit;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-tracking__field input:disabled {\n  opacity: 0.55;\n}\n.tf-tracking__actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin-top: 10px;\n}\n.tf-tracking__actions small {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-tracking__error {\n  margin: 8px 0 0;\n  color: var(--tf-run-bad);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-tracking__empty {\n  margin: 12px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-tracking__result {\n  margin-top: 16px;\n  padding-top: 11px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-tracking__result-head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.1em;\n}\n.tf-tracking__result-head small {\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  letter-spacing: 0;\n}\n.tf-tracking__facts {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 3px 12px;\n  margin: 9px 0 0;\n}\n.tf-tracking__facts > div {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  border-bottom: 1px dotted var(--tf-rule);\n  padding: 2px 0;\n}\n.tf-tracking__facts dt {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-tracking__facts dd {\n  margin: 0;\n  color: var(--tf-ink);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  text-align: right;\n  overflow-wrap: anywhere;\n}\n.tf-tracking__position {\n  margin: 8px 0 0;\n  color: var(--tf-ink);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-tracking__missing {\n  margin: 7px 0 0;\n  color: var(--tf-kind-wait);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-tracking__ports {\n  margin-top: 9px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-tracking__ports summary {\n  cursor: pointer;\n}\n.tf-tracking__ports ul {\n  margin: 5px 0 0;\n  padding: 0;\n  list-style: none;\n}\n.tf-tracking__ports li {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px 8px;\n  padding: 4px 0;\n  border-bottom: 1px dotted var(--tf-rule);\n}\n.tf-tracking__ports li span {\n  color: var(--tf-ink);\n}\n.tf-tracking__ports li small {\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n}\n.tf-tracking__ports li em {\n  flex-basis: 100%;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  font-style: normal;\n}\n.tf-tracking__contract {\n  margin-top: 18px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.55;\n}\n.tf-tracking__contract summary {\n  cursor: pointer;\n}\n.tf-tracking__contract p {\n  margin: 6px 0 0;\n}\n@container tf (max-width: 640px) {\n  .tf-tracking__form,\n  .tf-tracking__facts {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n\n/* src/client/styles/tour.css */\n.tf-tour {\n  --tf-tour-scrim: rgba(7, 11, 13, 0.62);\n  position: absolute;\n  inset: 0;\n  z-index: 200;\n  overflow: hidden;\n  pointer-events: none;\n}\n.tf-tour__blocker {\n  position: absolute;\n  inset: 0;\n  pointer-events: auto;\n  background: transparent;\n}\n.tf-tour__blocker.is-dim {\n  background: var(--tf-tour-scrim);\n}\n.tf-tour__spot {\n  position: absolute;\n  z-index: 1;\n  border: 1.5px solid var(--tf-oxblood);\n  border-radius: 2px;\n  box-shadow: 0 0 0 9999px var(--tf-tour-scrim), 0 0 0 4px color-mix(in srgb, var(--tf-oxblood) 18%, transparent);\n  pointer-events: none;\n  transition:\n    top 220ms ease,\n    left 220ms ease,\n    width 220ms ease,\n    height 220ms ease;\n  animation: tf-tour-ring 1.8s ease-out 1;\n}\n.tf-tour__card {\n  position: absolute;\n  z-index: 2;\n  width: min(380px, calc(100% - 32px));\n  max-height: calc(100% - 32px);\n  overflow: auto;\n  padding: 20px 22px 18px;\n  border: 1px solid var(--tf-rule-strong);\n  border-top: 3px double var(--tf-oxblood);\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  box-shadow: 0 18px 54px rgba(8, 12, 14, 0.32);\n  pointer-events: auto;\n  animation: tf-tour-card-in 260ms cubic-bezier(0.2, 0.8, 0.2, 1) both;\n}\n.tf-tour__close {\n  position: absolute;\n  top: 12px;\n  right: 12px;\n  width: 24px;\n  height: 24px;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  font-size: calc(18px * var(--tf-font-scale, 1));\n  line-height: 1;\n  cursor: pointer;\n}\n.tf-tour__eyebrow {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 10px;\n  padding-right: 20px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n}\n.tf-tour__chapter {\n  margin-top: 12px;\n  color: var(--tf-oxblood);\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  letter-spacing: 0.35em;\n}\n.tf-tour__card h2 {\n  margin: 4px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    \"Noto Serif CJK SC\",\n    serif;\n  font-size: calc(25px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.35;\n  letter-spacing: 0.01em;\n}\n.tf-tour__body {\n  margin: 10px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(12px * var(--tf-font-scale, 1));\n  line-height: 1.75;\n}\n.tf-tour__hint {\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n  margin: 12px 0 0;\n  padding-top: 8px;\n  border-top: 1px dotted var(--tf-rule);\n  color: var(--tf-ink);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-tour__hint i {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--tf-oxblood);\n}\n.tf-tour__progress {\n  display: flex;\n  gap: 4px;\n  margin-top: 16px;\n}\n.tf-tour__progress span {\n  flex: 1;\n  height: 2px;\n  background: var(--tf-rule);\n  transition: background-color 220ms ease;\n}\n.tf-tour__progress span[data-on=true] {\n  background: var(--tf-oxblood);\n}\n.tf-tour__actions {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  margin-top: 16px;\n  padding-top: 12px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-tour__skip {\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 0;\n  font: inherit;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  border-bottom: 1px solid currentColor;\n  cursor: pointer;\n}\n.tf-tour__nav {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n@keyframes tf-tour-card-in {\n  from {\n    opacity: 0;\n    translate: 0 8px;\n  }\n  to {\n    opacity: 1;\n    translate: 0 0;\n  }\n}\n@keyframes tf-tour-ring {\n  0% {\n    box-shadow: 0 0 0 9999px rgba(7, 11, 13, 0), 0 0 0 0 color-mix(in srgb, var(--tf-oxblood) 35%, transparent);\n  }\n  40% {\n    box-shadow: 0 0 0 9999px var(--tf-tour-scrim), 0 0 0 7px color-mix(in srgb, var(--tf-oxblood) 0%, transparent);\n  }\n  100% {\n    box-shadow: 0 0 0 9999px var(--tf-tour-scrim), 0 0 0 0 color-mix(in srgb, var(--tf-oxblood) 0%, transparent);\n  }\n}\n@container tf (max-width: 720px) {\n  .tf-tour__card,\n  .tf-tour__card--center {\n    top: auto !important;\n    right: 16px;\n    bottom: 120px;\n    left: 16px !important;\n    width: auto;\n    max-height: calc(100% - 136px);\n    transform: none !important;\n  }\n  .tf-tour__card h2 {\n    font-size: calc(22px * var(--tf-font-scale, 1));\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .tf-tour__card,\n  .tf-tour__spot {\n    animation: none;\n    transition: none;\n  }\n}\n\n/* src/client/styles/status-motion.css */\n.tf-run-pill,\n.tf-step-status,\n.tf-run-stamp,\n.tf-node__run,\n.tf-status,\n.tf-inspector__tab {\n  transition:\n    color 200ms ease,\n    border-color 200ms ease,\n    background-color 200ms ease,\n    opacity 200ms ease;\n}\n.tf-run-pill i,\n.tf-step-status i,\n.tf-run-stamp i,\n.tf-node__run i {\n  position: relative;\n  display: inline-block;\n  box-sizing: border-box;\n  flex: none;\n  border-radius: 50%;\n  background: currentColor;\n  transition:\n    background-color 180ms ease,\n    border-color 180ms ease,\n    transform 180ms ease,\n    opacity 180ms ease;\n}\n.tf-run-pill--running i,\n.tf-run-stamp--running i,\n.tf-step-status--running i,\n.tf-node__run--running i {\n  width: 8px;\n  height: 8px;\n  border: 1.2px solid currentColor;\n  border-right-color: transparent;\n  border-radius: 50%;\n  background: transparent;\n  animation: tf-status-spin 900ms linear infinite;\n}\n.tf-run-pill--paused i,\n.tf-run-stamp--paused i {\n  width: 7px;\n  height: 8px;\n  border: 0;\n  border-radius: 0;\n  background:\n    linear-gradient(\n      90deg,\n      currentColor 0 2px,\n      transparent 2px 4px,\n      currentColor 4px 6px);\n  animation: tf-status-breathe 2.2s ease-in-out infinite;\n}\n.tf-step-status--awaiting-input i,\n.tf-node__run--awaiting-input i {\n  width: 6px;\n  height: 6px;\n  background: currentColor;\n  animation: tf-status-beacon 1.5s ease-out infinite;\n}\n.tf-run-pill--completed i,\n.tf-run-stamp--completed i,\n.tf-step-status--succeeded i,\n.tf-node__run--succeeded i {\n  width: 8px;\n  height: 4.5px;\n  border: 0;\n  border-left: 1.4px solid currentColor;\n  border-bottom: 1.4px solid currentColor;\n  border-radius: 0;\n  background: transparent;\n  transform: rotate(-45deg) translateY(-1px);\n  animation: tf-status-check 360ms cubic-bezier(0.2, 0.8, 0.2, 1) both;\n}\n.tf-run-pill--completed,\n.tf-step-status--succeeded {\n  animation: tf-status-settle 420ms ease-out 1;\n}\n.tf-run-pill--failed i,\n.tf-run-stamp--failed i,\n.tf-step-status--failed i,\n.tf-node__run--failed i {\n  width: 7px;\n  height: 7px;\n  border: 0;\n  border-radius: 0;\n  background: transparent;\n}\n.tf-run-pill--failed i::before,\n.tf-run-pill--failed i::after,\n.tf-run-stamp--failed i::before,\n.tf-run-stamp--failed i::after,\n.tf-step-status--failed i::before,\n.tf-step-status--failed i::after,\n.tf-node__run--failed i::before,\n.tf-node__run--failed i::after {\n  content: \"\";\n  position: absolute;\n  top: 3px;\n  left: 0;\n  width: 7px;\n  height: 1.2px;\n  background: currentColor;\n}\n.tf-run-pill--failed i::before,\n.tf-run-stamp--failed i::before,\n.tf-step-status--failed i::before,\n.tf-node__run--failed i::before {\n  transform: rotate(45deg);\n}\n.tf-run-pill--failed i::after,\n.tf-run-stamp--failed i::after,\n.tf-step-status--failed i::after,\n.tf-node__run--failed i::after {\n  transform: rotate(-45deg);\n}\n.tf-run-pill--failed,\n.tf-step-status--failed {\n  animation: tf-status-shake 360ms ease-in-out 1;\n}\n.tf-run-pill--interrupted i,\n.tf-run-stamp--interrupted i {\n  width: 8px;\n  height: 8px;\n  border: 1.2px dashed currentColor;\n  background: transparent;\n  animation: tf-status-breathe 1.8s ease-in-out infinite;\n}\n.tf-run-pill--queued i,\n.tf-step-status--pending i,\n.tf-node__run--pending i {\n  width: 5px;\n  height: 5px;\n  border: 1px solid currentColor;\n  background: transparent;\n}\n.tf-run-pill--cancelled i,\n.tf-step-status--skipped i,\n.tf-node__run--skipped i {\n  width: 6px;\n  height: 1px;\n  border-radius: 0;\n  background: currentColor;\n  opacity: 0.55;\n}\n.tf-editor-bar__status[data-state] {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n.tf-editor-bar__status[data-state]::before {\n  content: \"\";\n  width: 5px;\n  height: 5px;\n  flex: none;\n  border-radius: 50%;\n  background: currentColor;\n}\n.tf-editor-bar__status[data-state=saved]::before {\n  background: var(--tf-run-ok);\n  box-shadow: 0 0 0 2px color-mix(in srgb, var(--tf-run-ok) 18%, transparent);\n}\n.tf-editor-bar__status[data-state=dirty]::before {\n  background: var(--tf-oxblood);\n  animation: tf-status-beacon 1.8s ease-out infinite;\n}\n.tf-editor-bar__status[data-state=saving]::before {\n  width: 6px;\n  height: 6px;\n  border: 1.2px solid var(--tf-run);\n  border-right-color: transparent;\n  background: transparent;\n  animation: tf-status-spin 800ms linear infinite;\n}\n.tf-sync__dot {\n  position: relative;\n}\n.tf-sync__dot::after {\n  content: \"\";\n  position: absolute;\n  inset: -3px;\n  border: 1px solid currentColor;\n  border-radius: 50%;\n  opacity: 0;\n}\n.tf-sync[data-state=online] .tf-sync__dot::after {\n  border-color: var(--tf-moss);\n  animation: tf-sync-ring 3.2s ease-out infinite;\n}\n.tf-sync[data-state=connecting] .tf-sync__dot::after {\n  border-color: var(--tf-steel);\n  animation: tf-sync-ring 1.2s ease-out infinite;\n}\n.tf-sync[data-state=offline] .tf-sync__dot::after {\n  border-color: var(--tf-oxblood);\n  animation: tf-sync-blink 1.2s steps(2, end) infinite;\n}\n.tf-run__progress[data-live=true] span,\n.tf-node[data-run-status=running] .tf-node__progress span {\n  position: relative;\n  overflow: hidden;\n}\n.tf-run__progress[data-live=true] span::after,\n.tf-node[data-run-status=running] .tf-node__progress span::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background:\n    linear-gradient(\n      90deg,\n      transparent,\n      color-mix(in srgb, var(--tf-paper) 55%, transparent),\n      transparent);\n  transform: translateX(-100%);\n  animation: tf-status-sheen 1.8s ease-in-out infinite;\n}\n.tf-node[data-run-current=true] {\n  animation: tf-node-breathe 2.8s ease-in-out infinite;\n}\n.tf-notice {\n  animation: tf-status-slide 180ms ease-out both;\n}\n.tf-node[data-run-status] {\n  transition:\n    border-color 220ms ease,\n    background-color 220ms ease,\n    box-shadow 220ms ease;\n}\n@keyframes tf-status-spin {\n  to {\n    transform: rotate(360deg);\n  }\n}\n@keyframes tf-status-breathe {\n  0%, 100% {\n    opacity: 0.65;\n  }\n  50% {\n    opacity: 1;\n  }\n}\n@keyframes tf-status-beacon {\n  0% {\n    box-shadow: 0 0 0 0 color-mix(in srgb, currentColor 38%, transparent);\n  }\n  70% {\n    box-shadow: 0 0 0 6px transparent;\n  }\n  100% {\n    box-shadow: 0 0 0 0 transparent;\n  }\n}\n@keyframes tf-status-check {\n  0% {\n    opacity: 0;\n    transform: rotate(-45deg) scale(0.35);\n  }\n  60% {\n    opacity: 1;\n    transform: rotate(-45deg) scale(1.15);\n  }\n  100% {\n    opacity: 1;\n    transform: rotate(-45deg) scale(1) translateY(-1px);\n  }\n}\n@keyframes tf-status-shake {\n  0%, 100% {\n    transform: translateX(0);\n  }\n  20% {\n    transform: translateX(-2px);\n  }\n  40% {\n    transform: translateX(2px);\n  }\n  60% {\n    transform: translateX(-1px);\n  }\n  80% {\n    transform: translateX(1px);\n  }\n}\n@keyframes tf-status-settle {\n  0% {\n    opacity: 0.45;\n  }\n  100% {\n    opacity: 1;\n  }\n}\n@keyframes tf-status-sheen {\n  0% {\n    transform: translateX(-100%);\n  }\n  55%, 100% {\n    transform: translateX(100%);\n  }\n}\n@keyframes tf-sync-ring {\n  0% {\n    opacity: 0.45;\n    transform: scale(0.55);\n  }\n  80%, 100% {\n    opacity: 0;\n    transform: scale(1.9);\n  }\n}\n@keyframes tf-sync-blink {\n  50% {\n    opacity: 0.8;\n  }\n}\n@keyframes tf-node-breathe {\n  0%, 100% {\n    box-shadow: 0 0 0 1px color-mix(in srgb, var(--tf-run) 35%, transparent), 0 8px 22px color-mix(in srgb, var(--tf-run) 12%, transparent);\n  }\n  50% {\n    box-shadow: 0 0 0 3px color-mix(in srgb, var(--tf-run) 22%, transparent), 0 10px 28px color-mix(in srgb, var(--tf-run) 16%, transparent);\n  }\n}\n@keyframes tf-status-slide {\n  from {\n    opacity: 0;\n    transform: translateY(-4px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .tf-run-pill i,\n  .tf-step-status i,\n  .tf-run-stamp i,\n  .tf-node__run i,\n  .tf-editor-bar__status[data-state]::before,\n  .tf-sync__dot::after,\n  .tf-run__progress[data-live=true] span::after,\n  .tf-node[data-run-status=running] .tf-node__progress span::after,\n  .tf-node[data-run-current=true],\n  .tf-run-pill--failed,\n  .tf-step-status--failed,\n  .tf-run-pill--completed,\n  .tf-step-status--succeeded,\n  .tf-notice {\n    animation: none !important;\n  }\n}\n\n/* src/client/styles/responsive.css */\n.tf-compact-only,\n.tf-compact-scrim {\n  display: none;\n}\n@container tf (max-width: 900px) {\n  .tf-topbar {\n    height: 54px;\n    min-height: 54px;\n    padding: 0 10px;\n    gap: 8px;\n    flex-wrap: nowrap;\n    overflow: hidden;\n  }\n  .tf-brand {\n    gap: 7px;\n  }\n  .tf-brand__mark {\n    width: 30px;\n    height: 30px;\n    font-size: calc(12px * var(--tf-font-scale, 1));\n  }\n  .tf-brand__name {\n    font-size: calc(14px * var(--tf-font-scale, 1));\n    letter-spacing: 0.04em;\n  }\n  .tf-crumbs {\n    display: none;\n  }\n  .tf-sync {\n    gap: 0;\n    font-size: 0;\n  }\n  .tf-sync__dot {\n    width: 7px;\n    height: 7px;\n  }\n  .tf-topbar__actions {\n    gap: 5px;\n  }\n  .tf-topbar__actions .tf-icon-button {\n    width: 28px;\n    height: 28px;\n  }\n  .tf-segmented button {\n    padding: 4px 8px;\n    font-size: calc(11px * var(--tf-font-scale, 1));\n  }\n  .tf-topbar__actions .tf-button--primary {\n    padding: 5px 8px;\n    font-size: calc(10px * var(--tf-font-scale, 1));\n    white-space: nowrap;\n  }\n  .tf-compact-only {\n    display: grid;\n  }\n  .tf-shell {\n    position: relative;\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .tf-workspace {\n    min-width: 0;\n  }\n  .tf-rail,\n  .tf-inspector {\n    position: absolute;\n    top: 0;\n    bottom: 0;\n    z-index: 41;\n    background: var(--tf-paper);\n    transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1);\n  }\n  .tf-rail {\n    left: 0;\n    width: min(300px, 86vw);\n    border-right: 1px solid var(--tf-rule);\n    box-shadow: 12px 0 30px color-mix(in srgb, var(--tf-ink) 18%, transparent);\n    transform: translateX(-105%);\n  }\n  .tf-shell--rail-open .tf-rail {\n    transform: translateX(0);\n  }\n  .tf-inspector {\n    right: 0;\n    width: min(360px, 92vw);\n    border-left: 1px solid var(--tf-rule);\n    box-shadow: -12px 0 30px color-mix(in srgb, var(--tf-ink) 18%, transparent);\n    transform: translateX(105%);\n  }\n  .tf-shell--inspector-open .tf-inspector {\n    transform: translateX(0);\n  }\n  .tf-compact-scrim {\n    display: block;\n    position: absolute;\n    inset: 0;\n    z-index: 40;\n    border: 0;\n    background: color-mix(in srgb, var(--tf-ink) 32%, transparent);\n  }\n  .tf-canvas__head {\n    padding: 10px 13px 8px;\n    gap: 8px;\n  }\n  .tf-canvas__title {\n    font-size: calc(20px * var(--tf-font-scale, 1));\n    line-height: 1.35;\n  }\n  .tf-canvas__meta {\n    flex-wrap: wrap;\n    justify-content: flex-end;\n    gap: 6px;\n  }\n  .tf-editor-bar {\n    flex-wrap: wrap;\n    gap: 6px;\n    padding: 6px 10px;\n  }\n  .tf-editor-bar__actions {\n    gap: 4px;\n  }\n  .tf-workspace--map {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n@container tf (max-width: 560px) {\n  .tf-brand__text,\n  .tf-sync {\n    display: none;\n  }\n  .tf-topbar {\n    gap: 6px;\n  }\n  .tf-topbar__actions {\n    gap: 4px;\n  }\n}\n\n/* src/client/styles/studio.css */\n.tf-studio {\n  --tf-studio-left: 288px;\n  --tf-studio-right: 326px;\n  --tf-canvas-dot: #c2cbc5;\n  --tf-canvas-bg: #f2f3ef;\n  --tf-edge: #93a19b;\n  --tf-node-bg: #fbfcf9;\n  --tf-node-shadow: 0 1px 2px rgba(28, 37, 40, 0.07), 0 8px 24px rgba(28, 37, 40, 0.04);\n  --tf-panel-tint: #f3f5f1;\n}\n.tf-page--dark.tf-studio {\n  --tf-canvas-dot: #334044;\n  --tf-canvas-bg: #11181c;\n  --tf-edge: #65767b;\n  --tf-node-bg: #222c30;\n  --tf-node-shadow: 0 1px 0 rgba(255, 255, 255, 0.035) inset, 0 14px 34px rgba(0, 0, 0, 0.34);\n  --tf-panel-tint: #171d20;\n}\n.tf-page--dark .tf-node-card {\n  border-color: #3e4b4f;\n}\n.tf-page--dark .tf-node-card:hover {\n  border-color: #556468;\n}\n.tf-page--dark .tf-node-card.is-selected {\n  border-color: var(--tf-node-accent);\n}\n.tf-studio button,\n.tf-studio input,\n.tf-studio textarea,\n.tf-studio select {\n  font-family: inherit;\n}\n.tf-studio-top {\n  flex: none;\n  height: 62px;\n  display: grid;\n  grid-template-columns: var(--tf-studio-left) minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 16px;\n  padding: 0 16px 0 18px;\n  background: var(--tf-paper);\n  border-bottom: 1px solid var(--tf-rule);\n  position: relative;\n  z-index: 20;\n}\n.tf-studio-brand {\n  display: flex;\n  align-items: center;\n  gap: 11px;\n  min-width: 0;\n}\n.tf-studio-brand__mark {\n  width: 32px;\n  height: 32px;\n  flex: none;\n  display: grid;\n  place-items: center;\n  background: var(--tf-ink);\n  color: var(--tf-paper);\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  letter-spacing: 0.04em;\n  border-radius: 2px;\n}\n.tf-studio-brand__text {\n  display: flex;\n  flex-direction: column;\n  line-height: 1.2;\n  min-width: 0;\n}\n.tf-studio-brand__text strong {\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(15px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  letter-spacing: 0.05em;\n}\n.tf-studio-brand__text em {\n  margin-top: 2px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  font-style: normal;\n  letter-spacing: 0.2em;\n  text-transform: uppercase;\n}\n.tf-studio-top__flow {\n  min-width: 0;\n}\n.tf-studio-top__name {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  min-width: 0;\n}\n.tf-studio-top__name h1 {\n  margin: 0;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(16px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  letter-spacing: 0.02em;\n}\n.tf-studio-top__sub {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  margin-top: 3px;\n  color: var(--tf-muted);\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-save-state {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n.tf-save-state::before {\n  content: \"\";\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--tf-run-ok);\n}\n.tf-save-state.is-dirty::before {\n  background: var(--tf-run-await);\n}\n.tf-save-state.is-saving::before {\n  background: var(--tf-run);\n  animation: tf-pulse-dot 1.2s ease-in-out infinite;\n}\n.tf-save-state.is-error {\n  color: var(--tf-run-bad);\n}\n.tf-save-state.is-error::before {\n  background: var(--tf-run-bad);\n}\n.tf-badge {\n  flex: none;\n  padding: 2px 7px;\n  border: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  letter-spacing: 0.05em;\n  white-space: nowrap;\n}\n.tf-badge--published {\n  border-color: color-mix(in srgb, var(--tf-run-ok) 46%, transparent);\n  color: var(--tf-run-ok);\n}\n.tf-run-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 2px 7px;\n  border: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-run-chip i {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--tf-muted);\n}\n.tf-run-chip.is-running i,\n.tf-run-chip.is-awaiting-human i,\n.tf-run-chip.is-awaiting-event i {\n  background: var(--tf-run);\n  animation: tf-pulse-dot 1.2s ease-in-out infinite;\n}\n.tf-run-chip.is-awaiting-human i,\n.tf-run-chip.is-awaiting-event i {\n  background: var(--tf-run-await);\n}\n.tf-run-chip.is-completed i {\n  background: var(--tf-run-ok);\n}\n.tf-run-chip.is-failed i {\n  background: var(--tf-run-bad);\n}\n.tf-studio-top__actions {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.tf-top-action {\n  height: 33px;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 0 10px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--tf-ink);\n  font-size: calc(11.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n  position: relative;\n  white-space: nowrap;\n}\n.tf-top-action:hover:not(:disabled) {\n  border-color: var(--tf-rule);\n  background: var(--tf-hover);\n}\n.tf-top-action:disabled {\n  opacity: 0.42;\n  cursor: default;\n}\n.tf-top-action--primary {\n  background: var(--tf-ink);\n  border-color: var(--tf-ink);\n  color: var(--tf-paper);\n}\n.tf-top-action--primary:hover:not(:disabled) {\n  background: var(--tf-oxblood);\n  border-color: var(--tf-oxblood);\n  color: var(--tf-on-accent);\n}\n.tf-top-action--danger {\n  border-color: color-mix(in srgb, var(--tf-oxblood) 38%, transparent);\n  color: var(--tf-oxblood);\n}\n.tf-top-action--danger:hover:not(:disabled) {\n  background: var(--tf-oxblood);\n  border-color: var(--tf-oxblood);\n  color: var(--tf-on-accent);\n}\n.tf-top-action--inbox.has-tasks {\n  color: var(--tf-oxblood);\n}\n.tf-top-action__badge {\n  min-width: 16px;\n  height: 16px;\n  display: inline-grid;\n  place-items: center;\n  padding: 0 4px;\n  background: var(--tf-oxblood);\n  color: var(--tf-on-accent);\n  border-radius: 9px;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  font-weight: 600;\n}\n.tf-top-icon {\n  width: 33px;\n  height: 33px;\n  border-color: transparent;\n}\n.tf-top-icon:hover {\n  border-color: var(--tf-rule);\n}\n.tf-icon-button {\n  flex: none;\n  display: grid;\n  place-items: center;\n  background: transparent;\n  color: var(--tf-ink);\n  cursor: pointer;\n}\n.tf-icon-button:hover:not(:disabled) {\n  color: var(--tf-oxblood);\n}\n.tf-studio-body {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  position: relative;\n}\n.tf-studio-left {\n  width: var(--tf-studio-left);\n  flex: none;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-paper);\n  border-right: 1px solid var(--tf-rule);\n}\n.tf-wf-rail {\n  flex: 0 1 auto;\n  max-height: 286px;\n  min-height: 156px;\n  display: flex;\n  flex-direction: column;\n  padding: 14px 12px 8px;\n  border-bottom: 1px solid var(--tf-rule);\n  background:\n    linear-gradient(\n      180deg,\n      var(--tf-paper) 0%,\n      color-mix(in srgb, var(--tf-paper) 82%, var(--tf-stone)) 100%);\n}\n.tf-wf-rail__head {\n  flex: none;\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  padding: 0 2px 9px;\n}\n.tf-wf-rail__eyebrow,\n.tf-palette__eyebrow,\n.tf-inspector__eyebrow,\n.tf-inbox__eyebrow,\n.tf-quickadd__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  letter-spacing: 0.18em;\n  text-transform: uppercase;\n}\n.tf-wf-rail__head h2,\n.tf-palette__title {\n  margin: 1px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(17px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  letter-spacing: 0.04em;\n}\n.tf-wf-rail__head .tf-icon-button,\n.tf-canvas__tools button,\n.tf-rundrawer .tf-icon-button {\n  width: 28px;\n  height: 28px;\n  border: 1px solid var(--tf-rule);\n  border-radius: 2px;\n}\n.tf-wf-create {\n  flex: none;\n  display: flex;\n  gap: 6px;\n  padding: 0 2px 9px;\n}\n.tf-wf-create .tf-input {\n  flex: 1;\n  min-width: 0;\n}\n.tf-wf-create > button {\n  flex: none;\n  border: 1px solid var(--tf-ink);\n  background: var(--tf-ink);\n  color: var(--tf-paper);\n  padding: 0 10px;\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-wf-create > button:disabled {\n  opacity: 0.45;\n  cursor: default;\n}\n.tf-wf-rail__search {\n  flex: none;\n  height: 28px;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin: 0 2px 7px;\n  padding: 0 8px;\n  border: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  background: var(--tf-paper);\n}\n.tf-wf-rail__search input {\n  width: 100%;\n  min-width: 0;\n  border: 0;\n  outline: 0;\n  background: transparent;\n  color: var(--tf-ink);\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n}\n.tf-wf-rail__list {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 0 0 2px;\n}\n.tf-wf-row {\n  width: 100%;\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  padding: 8px 8px 8px 7px;\n  border: 1px solid transparent;\n  border-left: 2px solid transparent;\n  background: transparent;\n  color: var(--tf-ink);\n  text-align: left;\n  cursor: pointer;\n}\n.tf-wf-row + .tf-wf-row {\n  margin-top: 2px;\n}\n.tf-wf-row:hover {\n  background: var(--tf-hover);\n}\n.tf-wf-row.is-active {\n  background: var(--tf-paper);\n  border-color: var(--tf-rule);\n  border-left-color: var(--tf-oxblood);\n  box-shadow: 0 1px 2px rgba(28, 37, 40, 0.04);\n}\n.tf-wf-row__mark {\n  padding-top: 4px;\n  flex: none;\n}\n.tf-wf-row__body {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n}\n.tf-wf-row__name {\n  font-size: calc(11.8px * var(--tf-font-scale, 1));\n  font-weight: 550;\n  line-height: 1.35;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-wf-row__meta {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--tf-muted);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n  overflow: hidden;\n}\n.tf-wf-row__meta em {\n  font-style: normal;\n}\n.tf-wf-row__meta em.is-published {\n  color: var(--tf-run-ok);\n}\n.tf-wf-row__run.is-running,\n.tf-wf-row__run.is-awaiting-human,\n.tf-wf-row__run.is-awaiting-event {\n  color: var(--tf-run-await);\n}\n.tf-wf-row__run.is-failed {\n  color: var(--tf-run-bad);\n}\n.tf-wf-row__run.is-completed {\n  color: var(--tf-run-ok);\n}\n.tf-wf-rail__empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 6px;\n  padding: 22px 8px;\n  color: var(--tf-muted);\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n}\n.tf-wf-rail__empty p {\n  margin: 0;\n}\n.tf-wf-rail__foot {\n  flex: none;\n  display: flex;\n  justify-content: space-between;\n  padding: 7px 3px 0;\n  border-top: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-run-dot {\n  width: 6px;\n  height: 6px;\n  display: inline-block;\n  border-radius: 50%;\n  background: var(--tf-rule-strong);\n}\n.tf-run-dot--running,\n.tf-run-dot--awaiting-human,\n.tf-run-dot--awaiting-event {\n  background: var(--tf-run-await);\n}\n.tf-run-dot--completed {\n  background: var(--tf-run-ok);\n}\n.tf-run-dot--failed {\n  background: var(--tf-run-bad);\n}\n.tf-run-dot--cancelled {\n  background: var(--tf-muted);\n}\n.tf-run-dot.is-pulse {\n  animation: tf-pulse-dot 1.4s ease-in-out infinite;\n}\n.tf-palette {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  padding: 14px 12px 0;\n  background: var(--tf-paper);\n}\n.tf-palette__head {\n  flex: none;\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  padding: 0 2px;\n}\n.tf-palette__count {\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  padding-top: 4px;\n}\n.tf-palette__hint {\n  flex: none;\n  margin: 7px 2px 10px;\n  color: var(--tf-muted);\n  font-size: calc(9.8px * var(--tf-font-scale, 1));\n  line-height: 1.55;\n}\n.tf-palette__tools {\n  flex: none;\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n  margin-bottom: 8px;\n}\n.tf-palette__search {\n  height: 30px;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  padding: 0 8px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n  color: var(--tf-muted);\n}\n.tf-palette__search input {\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  outline: 0;\n  background: transparent;\n  color: var(--tf-ink);\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n}\n.tf-palette__search button {\n  width: 18px;\n  height: 18px;\n  display: grid;\n  place-items: center;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  cursor: pointer;\n}\n.tf-palette__domain {\n  display: flex;\n  gap: 0;\n  border: 1px solid var(--tf-rule);\n  width: fit-content;\n}\n.tf-palette__domain button {\n  height: 24px;\n  padding: 0 10px;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-palette__domain button.is-on {\n  background: var(--tf-ink);\n  color: var(--tf-paper);\n}\n.tf-palette__groups {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding-bottom: 12px;\n}\n.tf-palette-group + .tf-palette-group {\n  margin-top: 5px;\n}\n.tf-palette-group__head {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  padding: 8px 4px 7px;\n  border: 0;\n  border-top: 1px solid var(--tf-rule);\n  background: transparent;\n  color: var(--tf-ink);\n  text-align: left;\n  cursor: pointer;\n}\n.tf-palette-group__mark {\n  width: 3px;\n  height: 14px;\n  background: var(--tf-palette-accent);\n  flex: none;\n}\n.tf-palette-group__text {\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n  min-width: 0;\n}\n.tf-palette-group__title {\n  font-size: calc(11.5px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  letter-spacing: 0.04em;\n}\n.tf-palette-group__eyebrow {\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n}\n.tf-palette-group__count {\n  margin-left: auto;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-palette-group__chevron {\n  color: var(--tf-muted);\n  transition: transform 160ms ease;\n  display: flex;\n}\n.tf-palette-group__chevron.is-open {\n  transform: rotate(180deg);\n}\n.tf-palette-group__items {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  padding: 0 0 7px;\n}\n.tf-palette-item {\n  width: 100%;\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  padding: 7px 7px 7px 6px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--tf-ink);\n  text-align: left;\n  cursor: grab;\n}\n.tf-palette-item:hover:not(:disabled) {\n  border-color: var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-palette-item:active:not(:disabled) {\n  cursor: grabbing;\n}\n.tf-palette-item.is-planned {\n  opacity: 0.43;\n  cursor: default;\n}\n.tf-palette-item__icon {\n  width: 24px;\n  height: 24px;\n  flex: none;\n  display: grid;\n  place-items: center;\n  color: var(--tf-palette-accent);\n  background: color-mix(in srgb, var(--tf-palette-accent) 9%, transparent);\n  border: 1px solid color-mix(in srgb, var(--tf-palette-accent) 20%, transparent);\n}\n.tf-palette-item__body {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n.tf-palette-item__label {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  font-size: calc(10.8px * var(--tf-font-scale, 1));\n  font-weight: 550;\n  line-height: 1.35;\n}\n.tf-palette-item__label em {\n  padding: 0 4px;\n  border: 1px solid color-mix(in srgb, var(--tf-oxblood) 34%, transparent);\n  color: var(--tf-oxblood);\n  font-size: calc(7.5px * var(--tf-font-scale, 1));\n  font-style: normal;\n  letter-spacing: 0.04em;\n  line-height: 1.5;\n}\n.tf-palette-item__label em.is-tool {\n  border-color: color-mix(in srgb, var(--tf-moss) 40%, transparent);\n  color: var(--tf-moss);\n}\n.tf-palette-subgroup {\n  margin-top: 7px;\n  padding-top: 7px;\n  border-top: 1px dashed var(--tf-rule);\n}\n.tf-palette-subgroup__head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  padding: 2px 4px 4px;\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  letter-spacing: 0.1em;\n  text-transform: uppercase;\n}\n.tf-palette-subgroup__head b {\n  margin-left: 4px;\n  color: var(--tf-rule-strong);\n  font-weight: 400;\n}\n.tf-palette-subgroup__head button {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  border: 1px solid var(--tf-rule);\n  background: transparent;\n  color: var(--tf-muted);\n  padding: 1px 5px;\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  letter-spacing: 0;\n  text-transform: none;\n  cursor: pointer;\n}\n.tf-palette-subgroup__head button:hover {\n  border-color: var(--tf-moss);\n  color: var(--tf-moss);\n}\n.tf-palette-subgroup__hint {\n  margin: 0 4px 5px;\n  color: var(--tf-muted);\n  font-size: calc(8.2px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  letter-spacing: 0;\n  text-transform: none;\n  font-weight: 400;\n}\n.tf-palette-subgroup__empty {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  padding: 7px 8px;\n  border: 1px dashed var(--tf-rule-strong);\n  background: transparent;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  text-align: left;\n  cursor: pointer;\n}\n.tf-palette-subgroup__empty:hover {\n  border-color: var(--tf-moss);\n  color: var(--tf-moss);\n}\n.tf-palette-item__desc {\n  color: var(--tf-muted);\n  font-size: calc(9.1px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n.tf-palette-item__grip {\n  margin-left: auto;\n  color: var(--tf-rule-strong);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  letter-spacing: -1px;\n  opacity: 0;\n  transition: opacity 120ms ease;\n}\n.tf-palette-item:hover .tf-palette-item__grip {\n  opacity: 1;\n}\n.tf-palette__empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 7px;\n  padding: 24px 10px;\n  color: var(--tf-muted);\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n  text-align: center;\n}\n.tf-palette__empty p {\n  margin: 0;\n}\n.tf-palette__empty button {\n  border: 0;\n  background: transparent;\n  color: var(--tf-oxblood);\n  font-size: inherit;\n  cursor: pointer;\n}\n.tf-studio-main {\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-canvas-bg);\n}\n.tf-studio-canvasbar {\n  flex: none;\n  height: 42px;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 0 14px;\n  border-bottom: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n}\n.tf-structure-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 3px 7px;\n  border: 1px solid var(--tf-rule);\n  background: transparent;\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-structure-chip.is-ok {\n  color: var(--tf-run-ok);\n}\n.tf-structure-chip.is-warn {\n  color: var(--tf-run-await);\n  border-color: color-mix(in srgb, var(--tf-run-await) 38%, transparent);\n}\n.tf-studio-canvasbar__hint {\n  color: var(--tf-muted);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-studio-canvasbar__actions {\n  margin-left: auto;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.tf-studio-canvasbar__run {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n  white-space: nowrap;\n}\n.tf-studio-canvasbar__run:hover {\n  color: var(--tf-oxblood);\n}\n.tf-studio-stage {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n}\n.tf-studio .tf-canvas {\n  flex: 1;\n  min-height: 0;\n  position: relative;\n  display: block;\n  background:\n    radial-gradient(\n      1200px 600px at 18% 0%,\n      color-mix(in srgb, var(--tf-paper) 42%, transparent),\n      transparent 60%),\n    var(--tf-canvas-bg);\n  overflow: hidden;\n}\n.tf-canvas__flow {\n  position: absolute;\n  inset: 0;\n}\n.tf-canvas__flow .react-flow__pane {\n  cursor: default;\n}\n.tf-studio .react-flow__node {\n  width: 232px;\n}\n.tf-node-card {\n  position: relative;\n  width: 100%;\n  min-height: 76px;\n  padding: 11px 13px 10px 15px;\n  background: var(--tf-node-bg);\n  border: 1px solid var(--tf-rule);\n  border-radius: 3px;\n  box-shadow: var(--tf-node-shadow);\n  transition:\n    border-color 140ms ease,\n    box-shadow 140ms ease,\n    transform 140ms ease;\n  overflow: visible;\n}\n.tf-node-card:hover {\n  border-color: var(--tf-rule-strong);\n}\n.tf-node-card.is-selected {\n  border-color: var(--tf-node-accent);\n  box-shadow: 0 0 0 2px color-mix(in srgb, var(--tf-node-accent) 16%, transparent), var(--tf-node-shadow);\n  transform: translateY(-1px);\n}\n.tf-node-card__accent {\n  position: absolute;\n  left: 0;\n  top: 0;\n  bottom: 0;\n  width: 3px;\n  border-radius: 3px 0 0 3px;\n  background: var(--tf-node-accent);\n}\n.tf-node-card__head {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  margin-bottom: 6px;\n}\n.tf-node-card__icon {\n  width: 24px;\n  height: 24px;\n  flex: none;\n  display: grid;\n  place-items: center;\n  color: var(--tf-node-accent);\n  background: color-mix(in srgb, var(--tf-node-accent) 10%, transparent);\n  border: 1px solid color-mix(in srgb, var(--tf-node-accent) 22%, transparent);\n  border-radius: 2px;\n}\n.tf-node-card__kind {\n  min-width: 0;\n  color: var(--tf-muted);\n  font-size: calc(8.3px * var(--tf-font-scale, 1));\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.tf-node-card__trade {\n  flex: none;\n  padding: 0 4px;\n  border: 1px solid color-mix(in srgb, var(--tf-oxblood) 30%, transparent);\n  color: var(--tf-oxblood);\n  font-size: calc(7.3px * var(--tf-font-scale, 1));\n  letter-spacing: 0.04em;\n}\n.tf-node-card__status {\n  margin-left: auto;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  flex: none;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-node-card__status i {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: currentColor;\n}\n.tf-node-card__status--running {\n  color: var(--tf-run);\n}\n.tf-node-card__status--awaiting-human,\n.tf-node-card__status--awaiting-event {\n  color: var(--tf-run-await);\n}\n.tf-node-card__status--succeeded {\n  color: var(--tf-run-ok);\n}\n.tf-node-card__status--failed {\n  color: var(--tf-run-bad);\n}\n.tf-node-card__status--skipped,\n.tf-node-card__status--cancelled {\n  color: var(--tf-muted);\n}\n.tf-node-card__title {\n  margin: 0;\n  font-size: calc(12.8px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  line-height: 1.35;\n  letter-spacing: 0.01em;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  cursor: text;\n}\n.tf-node-card__title-input {\n  width: 100%;\n  margin: 0;\n  padding: 1px 4px;\n  border: 1px solid var(--tf-node-accent);\n  border-radius: 1px;\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  font: inherit;\n  font-size: calc(12.8px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  outline: 0;\n}\n.tf-node-card__summary {\n  margin: 4px 0 0;\n  color: var(--tf-muted);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n  overflow: hidden;\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n}\n.tf-node-card__branches {\n  margin-top: 5px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-node-card__branch {\n  height: 25px;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  border-bottom: 1px solid color-mix(in srgb, var(--tf-rule) 55%, transparent);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-node-card__branch:last-child {\n  border-bottom: 0;\n}\n.tf-node-card__branch-dot {\n  width: 4px;\n  height: 4px;\n  border-radius: 50%;\n  background: var(--tf-node-accent);\n  flex: none;\n}\n.tf-node-card__branch-label {\n  color: var(--tf-ink);\n  font-weight: 550;\n  white-space: nowrap;\n}\n.tf-node-card__branch-rule {\n  margin-left: auto;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.tf-node-card__pulse {\n  position: absolute;\n  inset: -1px;\n  border: 1px solid var(--tf-run);\n  border-radius: 3px;\n  pointer-events: none;\n  animation: tf-node-pulse 1.6s ease-out infinite;\n}\n.tf-node-card__await {\n  position: absolute;\n  inset: -1px;\n  border: 1px dashed var(--tf-run-await);\n  border-radius: 3px;\n  pointer-events: none;\n  opacity: 0.7;\n}\n.tf-node-card.is-run-failed {\n  border-color: color-mix(in srgb, var(--tf-run-bad) 60%, var(--tf-rule));\n}\n.tf-node-card.is-run-skipped,\n.tf-node-card.is-run-cancelled {\n  opacity: 0.58;\n}\n.tf-node-card--broken {\n  padding: 14px;\n  color: var(--tf-run-bad);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-node-handle {\n  width: 9px;\n  height: 9px;\n  border: 1.5px solid var(--tf-node-accent);\n  background: var(--tf-node-bg);\n  border-radius: 50%;\n  transition: transform 120ms ease, background-color 120ms ease;\n}\n.tf-node-handle:hover {\n  transform: scale(1.35);\n  background: var(--tf-node-accent);\n}\n.tf-node-handle--in {\n  left: -5px;\n}\n.tf-node-handle--out {\n  right: -5px;\n}\n.tf-studio .react-flow__edge-path {\n  transition: stroke 160ms ease, opacity 160ms ease;\n}\n.tf-studio .react-flow__edge-text {\n  fill: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n}\n.tf-studio .react-flow__edge-textbg {\n  fill: var(--tf-paper);\n  stroke: var(--tf-rule);\n  stroke-width: 0.5;\n}\n.tf-edge-label {\n  position: absolute;\n  pointer-events: none;\n  padding: 1px 5px;\n  border: 1px solid var(--tf-rule);\n  background: color-mix(in srgb, var(--tf-paper) 92%, transparent);\n  color: var(--tf-muted);\n  font-size: calc(8.2px * var(--tf-font-scale, 1));\n  line-height: 1.4;\n  white-space: nowrap;\n  box-shadow: 0 1px 3px rgba(28, 37, 40, 0.05);\n}\n.tf-studio .react-flow__edge.tf-edge--dead .react-flow__edge-path {\n  opacity: 0.45;\n}\n.tf-studio .react-flow__edge.tf-edge--done .react-flow__edge-path {\n  opacity: 0.8;\n}\n.tf-studio .react-flow__edge.tf-edge--active .react-flow__edge-path {\n  stroke-dasharray: 7 4;\n}\n.tf-studio .react-flow__edge.selected .react-flow__edge-path {\n  stroke: var(--tf-oxblood) !important;\n  stroke-width: 1.8 !important;\n}\n.tf-studio .react-flow__minimap {\n  width: 148px;\n  height: 92px;\n  overflow: hidden;\n  border: 1px solid var(--tf-rule);\n  border-radius: 2px;\n  background: var(--tf-paper);\n  box-shadow: 0 2px 10px rgba(28, 37, 40, 0.06);\n}\n.tf-studio .react-flow__minimap-svg {\n  display: block;\n  width: 100%;\n  height: 100%;\n}\n.tf-studio .react-flow__attribution {\n  background: transparent;\n  color: var(--tf-muted);\n  font-size: 8px;\n  opacity: 0.55;\n}\n.tf-studio .react-flow__attribution a {\n  color: inherit;\n}\n.tf-canvas__tools {\n  position: absolute;\n  top: 12px;\n  right: 12px;\n  z-index: 8;\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  padding: 3px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n  box-shadow: 0 2px 10px rgba(28, 37, 40, 0.07);\n}\n.tf-canvas__tools button {\n  width: 26px;\n  height: 26px;\n  display: grid;\n  place-items: center;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  cursor: pointer;\n}\n.tf-canvas__tools button:hover {\n  background: var(--tf-hover);\n  color: var(--tf-ink);\n}\n.tf-canvas__tool-sep {\n  width: 1px;\n  height: 16px;\n  margin: 0 2px;\n  background: var(--tf-rule);\n}\n.tf-canvas__legend {\n  position: absolute;\n  left: 14px;\n  bottom: 12px;\n  z-index: 8;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 4px 8px;\n  background: color-mix(in srgb, var(--tf-paper) 86%, transparent);\n  border: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  backdrop-filter: blur(4px);\n}\n.tf-canvas__legend span {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n.tf-canvas__legend i {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n}\n.tf-canvas__legend i.is-source {\n  background: var(--tf-run-await);\n}\n.tf-canvas__legend i.is-control {\n  background: var(--tf-steel);\n}\n.tf-canvas__legend i.is-action {\n  background: var(--tf-moss);\n}\n.tf-canvas__legend em {\n  font-style: normal;\n  padding-left: 8px;\n  border-left: 1px solid var(--tf-rule);\n  opacity: 0.8;\n}\n.tf-quickadd {\n  position: absolute;\n  z-index: 40;\n  width: 292px;\n  max-height: 390px;\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-paper);\n  border: 1px solid var(--tf-rule-strong);\n  box-shadow: 0 18px 50px rgba(20, 27, 29, 0.22);\n}\n.tf-quickadd header {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  padding: 12px 12px 9px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-quickadd header strong {\n  display: block;\n  margin-top: 2px;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(14px * var(--tf-font-scale, 1));\n  font-weight: 600;\n}\n.tf-quickadd header button {\n  width: 24px;\n  height: 24px;\n  display: grid;\n  place-items: center;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  cursor: pointer;\n}\n.tf-quickadd__search {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin: 9px 10px;\n  padding: 0 8px;\n  height: 30px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n  color: var(--tf-muted);\n}\n.tf-quickadd__search input {\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  outline: 0;\n  background: transparent;\n  color: var(--tf-ink);\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n}\n.tf-quickadd__list {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 0 8px 9px;\n}\n.tf-quickadd__group + .tf-quickadd__group {\n  margin-top: 4px;\n}\n.tf-quickadd__group-title {\n  padding: 5px 5px 3px;\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  letter-spacing: 0.12em;\n}\n.tf-quickadd__group button {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  padding: 6px 7px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--tf-ink);\n  text-align: left;\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-quickadd__group button:hover {\n  background: var(--tf-stone);\n  border-color: var(--tf-rule);\n}\n.tf-quickadd__group button em {\n  margin-left: auto;\n  color: var(--tf-oxblood);\n  font-size: calc(7.5px * var(--tf-font-scale, 1));\n  font-style: normal;\n  border: 1px solid color-mix(in srgb, var(--tf-oxblood) 30%, transparent);\n  padding: 0 3px;\n}\n.tf-quickadd__empty {\n  padding: 18px;\n  color: var(--tf-muted);\n  text-align: center;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-studio .tf-inspector {\n  width: var(--tf-studio-right);\n  flex: none;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-paper);\n  border-left: 1px solid var(--tf-rule);\n}\n.tf-inspector__head {\n  flex: none;\n  padding: 15px 17px 13px;\n  border-bottom: 1px solid var(--tf-rule);\n  position: relative;\n}\n.tf-inspector__head h2 {\n  margin: 2px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(19px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  letter-spacing: 0.02em;\n  line-height: 1.3;\n}\n.tf-inspector__head .tf-badge {\n  position: absolute;\n  right: 17px;\n  top: 17px;\n}\n.tf-inspector__head--node {\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n  border-top: 3px solid var(--tf-inspector-accent);\n  padding-top: 13px;\n}\n.tf-inspector__node-icon {\n  width: 32px;\n  height: 32px;\n  flex: none;\n  display: grid;\n  place-items: center;\n  color: var(--tf-inspector-accent);\n  background: color-mix(in srgb, var(--tf-inspector-accent) 10%, transparent);\n  border: 1px solid color-mix(in srgb, var(--tf-inspector-accent) 22%, transparent);\n}\n.tf-inspector__scroll {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding-bottom: 26px;\n}\n.tf-inspector__type-desc {\n  margin: 13px 17px 0;\n  color: var(--tf-muted);\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-node-id {\n  margin: 6px 17px 0;\n  color: var(--tf-rule-strong);\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace;\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n}\n.tf-config-editor {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.tf-config-row {\n  display: grid;\n  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.25fr) 22px;\n  gap: 4px;\n  align-items: center;\n}\n.tf-config-row .tf-input {\n  height: 28px;\n  font-size: calc(9.2px * var(--tf-font-scale, 1));\n  background: var(--tf-stone);\n}\n.tf-config-row > button {\n  width: 22px;\n  height: 22px;\n  display: grid;\n  place-items: center;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  cursor: pointer;\n}\n.tf-config-row > button:hover {\n  color: var(--tf-oxblood);\n}\n.tf-config-editor code {\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace;\n  color: var(--tf-steel);\n  font-size: 0.92em;\n}\n.tf-tool-summary {\n  margin: 10px 17px 0;\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  padding: 8px 9px;\n  border: 1px solid color-mix(in srgb, var(--tf-moss) 30%, var(--tf-rule));\n  background: color-mix(in srgb, var(--tf-moss) 7%, transparent);\n  color: var(--tf-moss);\n}\n.tf-tool-summary > div {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n.tf-tool-summary strong {\n  color: var(--tf-ink);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  font-weight: 600;\n}\n.tf-tool-summary span {\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n}\n.tf-tool-summary > button {\n  margin-left: auto;\n  flex: none;\n  border: 1px solid color-mix(in srgb, var(--tf-moss) 38%, var(--tf-rule));\n  background: transparent;\n  color: var(--tf-moss);\n  padding: 2px 6px;\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-tool-summary > button:hover {\n  background: var(--tf-moss);\n  color: var(--tf-paper);\n}\n.tf-inspector__section {\n  padding: 14px 17px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-inspector__section:first-child {\n  border-top: 0;\n}\n.tf-inspector__section-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  margin-bottom: 10px;\n  color: var(--tf-ink);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  letter-spacing: 0.1em;\n  text-transform: uppercase;\n}\n.tf-inspector__saving {\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  font-weight: 400;\n  letter-spacing: 0;\n}\n.tf-studio .tf-field {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  margin: 0 0 12px;\n}\n.tf-studio .tf-field:last-child {\n  margin-bottom: 0;\n}\n.tf-studio .tf-field__label {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.4;\n}\n.tf-studio .tf-field__label em {\n  color: var(--tf-oxblood);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  font-style: normal;\n}\n.tf-studio .tf-field__label em.is-required {\n  padding: 0 4px;\n  border: 1px solid color-mix(in srgb, var(--tf-oxblood) 30%, transparent);\n}\n.tf-studio .tf-field__help {\n  color: var(--tf-muted);\n  font-size: calc(8.8px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n  opacity: 0.84;\n}\n.tf-studio .tf-input,\n.tf-studio .tf-textarea,\n.tf-studio .tf-select {\n  width: 100%;\n  min-width: 0;\n  border: 1px solid var(--tf-rule);\n  border-radius: 1px;\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  padding: 7px 9px;\n  font: inherit;\n  font-size: calc(10.8px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n  outline: 0;\n  transition: border-color 120ms ease, background-color 120ms ease;\n}\n.tf-studio .tf-input {\n  height: 32px;\n}\n.tf-studio .tf-textarea {\n  resize: vertical;\n  min-height: 58px;\n}\n.tf-studio .tf-input:focus,\n.tf-studio .tf-textarea:focus,\n.tf-studio .tf-select:focus {\n  border-color: var(--tf-steel);\n  background: var(--tf-paper);\n}\n.tf-studio .tf-input::placeholder,\n.tf-studio .tf-textarea::placeholder {\n  color: var(--tf-muted);\n  opacity: 0.6;\n}\n.tf-input--mono,\n.tf-textarea--mono {\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace !important;\n  font-size: calc(9.8px * var(--tf-font-scale, 1)) !important;\n}\n.tf-file-picker {\n  width: 100%;\n  min-height: 44px;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 8px 9px;\n  border: 1px dashed var(--tf-rule-strong);\n  background: var(--tf-stone);\n  color: var(--tf-ink);\n  text-align: left;\n  cursor: pointer;\n}\n.tf-file-picker:hover:not(:disabled) {\n  border-color: var(--tf-moss);\n  color: var(--tf-moss);\n}\n.tf-file-picker.is-empty {\n  color: var(--tf-muted);\n}\n.tf-file-picker span {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: calc(10px * var(--tf-font-scale, 1));\n}\n.tf-file-picker em {\n  margin-left: auto;\n  flex: none;\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  font-style: normal;\n}\n.tf-studio .tf-switch {\n  width: 40px;\n  height: 22px;\n  flex: none;\n  position: relative;\n  margin: 0;\n  padding: 0;\n  border: 1px solid var(--tf-rule-strong);\n  border-radius: 12px;\n  background: var(--tf-stone);\n  cursor: pointer;\n}\n.tf-studio .tf-switch span {\n  position: absolute;\n  left: 2px;\n  top: 2px;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  background: var(--tf-rule-strong);\n  transition: transform 150ms ease, background-color 150ms ease;\n}\n.tf-studio .tf-switch em {\n  display: none;\n}\n.tf-studio .tf-switch.is-on {\n  border-color: var(--tf-moss);\n  background: var(--tf-moss);\n}\n.tf-studio .tf-switch.is-on span {\n  transform: translateX(18px);\n  background: var(--tf-paper);\n}\n.tf-studio .tf-button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  height: 32px;\n  padding: 0 12px;\n  border: 1px solid var(--tf-rule-strong);\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n  white-space: nowrap;\n}\n.tf-studio .tf-button:hover:not(:disabled) {\n  border-color: var(--tf-oxblood);\n  color: var(--tf-oxblood);\n}\n.tf-studio .tf-button--primary {\n  background: var(--tf-ink);\n  border-color: var(--tf-ink);\n  color: var(--tf-paper);\n}\n.tf-studio .tf-button--primary:hover:not(:disabled) {\n  background: var(--tf-oxblood);\n  border-color: var(--tf-oxblood);\n  color: var(--tf-on-accent);\n}\n.tf-studio .tf-button--danger {\n  border-color: color-mix(in srgb, var(--tf-oxblood) 55%, var(--tf-rule));\n  color: var(--tf-oxblood);\n  background: transparent;\n}\n.tf-studio .tf-button--danger:hover:not(:disabled),\n.tf-studio .tf-button--danger.is-armed {\n  background: var(--tf-oxblood);\n  border-color: var(--tf-oxblood);\n  color: var(--tf-on-accent);\n}\n.tf-studio .tf-button:disabled {\n  opacity: 0.45;\n  cursor: default;\n}\n.tf-studio .tf-button--small {\n  height: 27px;\n  padding: 0 9px;\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n}\n.tf-inspector__actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.tf-inspector__note {\n  margin: 0 0 10px;\n  color: var(--tf-muted);\n  font-size: calc(9.8px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-inspector__section--danger .tf-inspector__section-head {\n  color: var(--tf-oxblood);\n}\n.tf-inspector__section--danger {\n  border-top-color: color-mix(in srgb, var(--tf-oxblood) 22%, var(--tf-rule));\n}\n.tf-branches,\n.tf-form-editor {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.tf-branch-editor {\n  padding: 7px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-branch-editor__top {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n}\n.tf-branch-editor__index {\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  width: 14px;\n  flex: none;\n}\n.tf-branch-editor__top .tf-input {\n  height: 28px;\n  flex: 1;\n  background: var(--tf-paper);\n}\n.tf-branch-editor__default {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-branch-editor__default input {\n  accent-color: var(--tf-oxblood);\n  width: 12px;\n  height: 12px;\n}\n.tf-branch-editor__top > button,\n.tf-form-editor__row > button {\n  width: 22px;\n  height: 22px;\n  flex: none;\n  display: grid;\n  place-items: center;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  cursor: pointer;\n}\n.tf-branch-editor__top > button:hover,\n.tf-form-editor__row > button:hover {\n  color: var(--tf-oxblood);\n}\n.tf-branch-editor__rule {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) 78px minmax(0, 1fr);\n  gap: 4px;\n  margin-top: 5px;\n}\n.tf-branch-editor__rule .tf-input,\n.tf-branch-editor__rule .tf-select {\n  height: 27px;\n  background: var(--tf-paper);\n  font-size: calc(9.3px * var(--tf-font-scale, 1));\n}\n.tf-form-editor__row {\n  padding: 7px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-form-editor__main {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n}\n.tf-form-editor__main .tf-input,\n.tf-form-editor__main .tf-select {\n  height: 27px;\n  background: var(--tf-paper);\n  font-size: calc(9.3px * var(--tf-font-scale, 1));\n}\n.tf-form-editor__main .tf-input:nth-child(1) {\n  flex: 1.15;\n}\n.tf-form-editor__main .tf-input:nth-child(2) {\n  flex: 1;\n}\n.tf-form-editor__main .tf-select {\n  flex: 0 0 66px;\n}\n.tf-form-editor__required {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-form-editor__required input {\n  width: 11px;\n  height: 11px;\n  accent-color: var(--tf-oxblood);\n}\n.tf-form-editor__row .tf-textarea {\n  margin-top: 5px;\n  min-height: 42px;\n  background: var(--tf-paper);\n}\n.tf-add-row {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n  height: 28px;\n  border: 1px dashed var(--tf-rule-strong);\n  background: transparent;\n  color: var(--tf-muted);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-add-row:hover:not(:disabled) {\n  border-color: var(--tf-oxblood);\n  color: var(--tf-oxblood);\n}\n.tf-add-row:disabled {\n  opacity: 0.4;\n  cursor: default;\n}\n.tf-port-summary {\n  display: flex;\n  gap: 8px;\n  align-items: stretch;\n}\n.tf-port-summary > div {\n  flex: 1;\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  padding: 7px 9px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-port-summary span {\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-port-summary strong {\n  font-size: calc(15px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-port-summary p {\n  flex-basis: 100%;\n  margin: 0;\n  color: var(--tf-muted);\n  font-size: calc(8.8px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-flow-stats {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 5px;\n  margin-bottom: 10px;\n}\n.tf-flow-stats span {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  padding: 7px 8px;\n  border: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  background: var(--tf-stone);\n}\n.tf-flow-stats strong {\n  color: var(--tf-ink);\n  font-size: calc(15px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  line-height: 1.2;\n}\n.tf-validation {\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n  padding: 8px 9px;\n}\n.tf-validation__head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n}\n.tf-validation__head .is-ok {\n  color: var(--tf-run-ok);\n}\n.tf-validation__head .is-warn {\n  color: var(--tf-run-await);\n}\n.tf-validation ul {\n  margin: 6px 0 0;\n  padding: 0 0 0 14px;\n  color: var(--tf-muted);\n  font-size: calc(8.8px * var(--tf-font-scale, 1));\n  line-height: 1.55;\n}\n.tf-run-card {\n  margin: 13px 17px 0;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-run-card__top {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 9px;\n}\n.tf-run-card__top > div {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n}\n.tf-run-card__top strong {\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n  font-weight: 600;\n}\n.tf-run-card__top span {\n  color: var(--tf-muted);\n  font-size: calc(8.8px * var(--tf-font-scale, 1));\n}\n.tf-run-card__top > button {\n  margin-left: auto;\n  border: 0;\n  background: transparent;\n  color: var(--tf-oxblood);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  cursor: pointer;\n  white-space: nowrap;\n}\n.tf-run-card__inbox {\n  width: calc(100% - 18px);\n  margin: 0 9px 9px;\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  padding: 6px 7px;\n  border: 1px solid color-mix(in srgb, var(--tf-run-await) 35%, var(--tf-rule));\n  background: color-mix(in srgb, var(--tf-run-await) 8%, transparent);\n  color: var(--tf-run-await);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  cursor: pointer;\n  text-align: left;\n}\n.tf-empty-card {\n  margin: 13px 17px 0;\n  display: flex;\n  gap: 9px;\n  padding: 10px;\n  border: 1px dashed var(--tf-rule-strong);\n  color: var(--tf-muted);\n}\n.tf-empty-card strong {\n  display: block;\n  color: var(--tf-ink);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  font-weight: 600;\n}\n.tf-empty-card p {\n  margin: 2px 0 0;\n  font-size: calc(8.8px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n}\n.tf-studio-none {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 7px;\n  color: var(--tf-muted);\n  text-align: center;\n  padding: 30px;\n}\n.tf-studio-none h2 {\n  margin: 3px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(20px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  color: var(--tf-ink);\n}\n.tf-studio-none p {\n  margin: 0;\n  max-width: 360px;\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-rundrawer {\n  flex: 0 0 282px;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-paper);\n  border-top: 1px solid var(--tf-rule-strong);\n  box-shadow: 0 -8px 24px rgba(28, 37, 40, 0.04);\n}\n.tf-rundrawer__head {\n  flex: none;\n  height: 38px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 0 11px 0 14px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-rundrawer__title {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n}\n.tf-rundrawer__title strong {\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  white-space: nowrap;\n}\n.tf-rundrawer__meta {\n  color: var(--tf-muted);\n  font-size: calc(8.8px * var(--tf-font-scale, 1));\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-rundrawer__acts {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.tf-rundrawer__inbox {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  border: 1px solid color-mix(in srgb, var(--tf-run-await) 40%, var(--tf-rule));\n  background: transparent;\n  color: var(--tf-run-await);\n  height: 24px;\n  padding: 0 7px;\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-rundrawer__empty {\n  flex: 1;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 9px;\n  color: var(--tf-muted);\n}\n.tf-rundrawer__empty strong {\n  display: block;\n  color: var(--tf-ink);\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n}\n.tf-rundrawer__empty p {\n  margin: 2px 0 0;\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-rundrawer__body {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: minmax(190px, 0.85fr) minmax(210px, 0.95fr) minmax(260px, 1.25fr);\n}\n.tf-rundrawer__nodes,\n.tf-rundrawer__events,\n.tf-rundrawer__logs {\n  min-height: 0;\n  overflow-y: auto;\n  padding: 8px 10px 10px;\n  border-right: 1px solid var(--tf-rule);\n}\n.tf-rundrawer__logs {\n  border-right: 0;\n}\n.tf-rundrawer__section-label {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  margin-bottom: 5px;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n}\n.tf-rundrawer__section-label--spaced {\n  margin-top: 10px;\n  padding-top: 8px;\n  border-top: 1px solid var(--tf-rule);\n}\n.tf-rundata {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n.tf-rundata__item {\n  padding: 7px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-rundata__head {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  margin-bottom: 5px;\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n}\n.tf-rundata__head strong {\n  color: var(--tf-ink);\n  font-weight: 600;\n}\n.tf-dataset__meta {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  margin-bottom: 4px;\n}\n.tf-dataset__meta strong {\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  font-weight: 600;\n}\n.tf-dataset__meta span {\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-dataset__table-wrap {\n  overflow-x: auto;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n}\n.tf-dataset__table {\n  border-collapse: collapse;\n  width: 100%;\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-dataset__table th,\n.tf-dataset__table td {\n  padding: 3px 6px;\n  border-bottom: 1px solid var(--tf-rule);\n  text-align: left;\n  max-width: 160px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.tf-dataset__table th {\n  color: var(--tf-muted);\n  font-weight: 600;\n  background: var(--tf-stone);\n}\n.tf-dataset__table tr:last-child td {\n  border-bottom: 0;\n}\n.tf-dataset__source {\n  display: block;\n  margin-top: 3px;\n  color: var(--tf-rule-strong);\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace;\n  font-size: calc(7.5px * var(--tf-font-scale, 1));\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-artifact {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  margin-top: 5px;\n  padding: 5px 7px;\n  border: 1px solid color-mix(in srgb, var(--tf-moss) 35%, var(--tf-rule));\n  background: color-mix(in srgb, var(--tf-moss) 7%, transparent);\n  color: var(--tf-moss);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  text-decoration: none;\n}\n.tf-artifact:hover {\n  background: var(--tf-moss);\n  color: var(--tf-paper);\n}\n.tf-artifact span {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-artifact em {\n  margin-left: auto;\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  font-style: normal;\n}\n.tf-rundrawer__section-label span {\n  font-weight: 400;\n  letter-spacing: 0;\n  text-transform: none;\n}\n.tf-rundrawer__node-list {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n.tf-run-node {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  padding: 4px 4px;\n  border: 0;\n  background: transparent;\n  color: var(--tf-ink);\n  text-align: left;\n  font-size: calc(9.2px * var(--tf-font-scale, 1));\n  cursor: pointer;\n}\n.tf-run-node:hover {\n  background: var(--tf-hover);\n}\n.tf-run-node__dot {\n  width: 5px;\n  height: 5px;\n  flex: none;\n  border-radius: 50%;\n  background: var(--tf-rule-strong);\n}\n.tf-run-node__dot.is-running {\n  background: var(--tf-run);\n  animation: tf-pulse-dot 1.1s infinite;\n}\n.tf-run-node__dot.is-awaiting-human,\n.tf-run-node__dot.is-awaiting-event {\n  background: var(--tf-run-await);\n}\n.tf-run-node__dot.is-succeeded {\n  background: var(--tf-run-ok);\n}\n.tf-run-node__dot.is-failed {\n  background: var(--tf-run-bad);\n}\n.tf-run-node__dot.is-skipped,\n.tf-run-node__dot.is-cancelled {\n  background: var(--tf-muted);\n  opacity: 0.5;\n}\n.tf-run-node__icon {\n  flex: none;\n  display: flex;\n}\n.tf-run-node__title {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-run-node__status {\n  margin-left: auto;\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-run-node__attempt {\n  color: var(--tf-run-await);\n  font-size: calc(7.5px * var(--tf-font-scale, 1));\n}\n.tf-rundrawer__hint {\n  margin: 4px 2px;\n  color: var(--tf-muted);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n  line-height: 1.5;\n}\n.tf-wait-card {\n  margin-bottom: 7px;\n  padding: 7px;\n  border: 1px solid color-mix(in srgb, var(--tf-run-await) 30%, var(--tf-rule));\n  background: color-mix(in srgb, var(--tf-run-await) 5%, transparent);\n}\n.tf-wait-card__head {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  margin-bottom: 5px;\n  color: var(--tf-run-await);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-wait-card__head strong {\n  color: var(--tf-ink);\n  font-weight: 600;\n}\n.tf-wait-card__head code {\n  margin-left: auto;\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace;\n  font-size: calc(7.8px * var(--tf-font-scale, 1));\n  color: var(--tf-muted);\n}\n.tf-wait-card .tf-textarea {\n  min-height: 42px;\n  background: var(--tf-paper);\n  margin-bottom: 5px;\n}\n.tf-wait-card__error {\n  display: block;\n  color: var(--tf-run-bad);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  margin-bottom: 4px;\n}\n.tf-run-task {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  padding: 6px;\n  border: 1px solid var(--tf-rule);\n  background: transparent;\n  color: var(--tf-ink);\n  text-align: left;\n  cursor: pointer;\n}\n.tf-run-task + .tf-run-task {\n  margin-top: 4px;\n}\n.tf-run-task > span:nth-child(2) {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n}\n.tf-run-task strong {\n  font-size: calc(9.2px * var(--tf-font-scale, 1));\n  font-weight: 600;\n}\n.tf-run-task em {\n  color: var(--tf-muted);\n  font-size: calc(8.2px * var(--tf-font-scale, 1));\n  font-style: normal;\n}\n.tf-run-task > svg {\n  margin-left: auto;\n  color: var(--tf-muted);\n  transform: rotate(-90deg);\n}\n.tf-runlogs {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n.tf-runlog {\n  display: flex;\n  gap: 7px;\n  padding: 2px 3px;\n  border-radius: 1px;\n  color: var(--tf-muted);\n  font-size: calc(8.8px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n}\n.tf-runlog time {\n  flex: none;\n  color: var(--tf-rule-strong);\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace;\n  font-size: calc(8px * var(--tf-font-scale, 1));\n}\n.tf-runlog.is-warn span {\n  color: var(--tf-run-await);\n}\n.tf-runlog.is-error span {\n  color: var(--tf-run-bad);\n}\n.tf-inbox-overlay {\n  position: fixed;\n  inset: 0;\n  z-index: 300;\n  display: grid;\n  place-items: center;\n  padding: 24px;\n  background: rgba(15, 20, 22, 0.42);\n  backdrop-filter: blur(5px);\n  animation: tf-fade-in 160ms ease-out;\n}\n.tf-inbox {\n  width: min(920px, 96vw);\n  height: min(680px, 90vh);\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-paper);\n  border: 1px solid var(--tf-rule-strong);\n  box-shadow: 0 30px 90px rgba(8, 12, 13, 0.36);\n  animation: tf-inbox-in 220ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n.tf-inbox__head {\n  flex: none;\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  padding: 16px 18px 13px;\n  border-bottom: 1px solid var(--tf-rule);\n}\n.tf-inbox__head h2 {\n  margin: 2px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(21px * var(--tf-font-scale, 1));\n  font-weight: 600;\n}\n.tf-inbox__head h2 span {\n  color: var(--tf-muted);\n  font-family:\n    \"PingFang SC\",\n    \"Microsoft YaHei\",\n    sans-serif;\n  font-size: calc(13px * var(--tf-font-scale, 1));\n  font-weight: 400;\n}\n.tf-inbox__head .tf-icon-button {\n  width: 30px;\n  height: 30px;\n  border: 1px solid var(--tf-rule);\n}\n.tf-inbox__body {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: 258px minmax(0, 1fr);\n}\n.tf-inbox__list {\n  min-height: 0;\n  overflow-y: auto;\n  padding: 8px;\n  border-right: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-inbox-item {\n  width: 100%;\n  display: flex;\n  gap: 8px;\n  padding: 9px 8px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--tf-ink);\n  text-align: left;\n  cursor: pointer;\n}\n.tf-inbox-item:hover {\n  background: var(--tf-hover);\n}\n.tf-inbox-item.is-active {\n  background: var(--tf-paper);\n  border-color: var(--tf-rule);\n  box-shadow: 0 1px 2px rgba(28, 37, 40, 0.04);\n}\n.tf-inbox-item__mode {\n  width: 24px;\n  height: 24px;\n  flex: none;\n  display: grid;\n  place-items: center;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n  color: var(--tf-kind-human);\n}\n.tf-inbox-item__mode.is-approval {\n  color: var(--tf-moss);\n}\n.tf-inbox-item__mode.is-human {\n  color: var(--tf-kind-human);\n}\n.tf-inbox-item__body {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n.tf-inbox-item__title {\n  font-size: calc(10.8px * var(--tf-font-scale, 1));\n  font-weight: 600;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-inbox-item__meta,\n.tf-inbox-item__time {\n  color: var(--tf-muted);\n  font-size: calc(8.8px * var(--tf-font-scale, 1));\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-inbox-item__time {\n  font-size: calc(8.2px * var(--tf-font-scale, 1));\n  opacity: 0.8;\n}\n.tf-inbox__detail {\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n}\n.tf-inbox__detail-head {\n  flex: none;\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 15px 20px 10px;\n}\n.tf-inbox__detail-head h3 {\n  margin: 2px 0 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(19px * var(--tf-font-scale, 1));\n  font-weight: 600;\n}\n.tf-task-mode {\n  flex: none;\n  padding: 2px 7px;\n  border: 1px solid var(--tf-rule);\n  color: var(--tf-kind-human);\n  font-size: calc(9px * var(--tf-font-scale, 1));\n}\n.tf-task-mode--approval {\n  color: var(--tf-moss);\n}\n.tf-inbox__instructions {\n  flex: none;\n  margin: 0 20px 10px;\n  padding: 8px 10px;\n  border-left: 2px solid var(--tf-kind-human);\n  background: var(--tf-stone);\n  color: var(--tf-muted);\n  font-size: calc(10px * var(--tf-font-scale, 1));\n  line-height: 1.6;\n}\n.tf-inbox__scroll {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 0 20px 12px;\n}\n.tf-inbox__payload {\n  margin-bottom: 14px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-inbox__payload-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 6px 9px;\n  border-bottom: 1px solid var(--tf-rule);\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  letter-spacing: 0.08em;\n  text-transform: uppercase;\n}\n.tf-inbox__payload-head details {\n  text-transform: none;\n  letter-spacing: 0;\n}\n.tf-inbox__payload-head summary {\n  cursor: pointer;\n  color: var(--tf-steel);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n}\n.tf-inbox__payload-head pre {\n  max-height: 160px;\n  overflow: auto;\n  margin: 6px 0 0;\n  padding: 8px;\n  background: var(--tf-paper);\n  color: var(--tf-ink);\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace;\n  font-size: calc(8.6px * var(--tf-font-scale, 1));\n  line-height: 1.45;\n}\n.tf-payload-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 1px;\n  background: var(--tf-rule);\n}\n.tf-payload-grid > div {\n  min-width: 0;\n  padding: 6px 8px;\n  background: var(--tf-stone);\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n.tf-payload-grid span {\n  color: var(--tf-muted);\n  font-size: calc(8px * var(--tf-font-scale, 1));\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace;\n}\n.tf-payload-grid strong {\n  color: var(--tf-ink);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.tf-inbox__form {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  margin-bottom: 10px;\n}\n.tf-inbox__error {\n  display: flex;\n  gap: 7px;\n  margin-bottom: 10px;\n  padding: 8px 9px;\n  border: 1px solid color-mix(in srgb, var(--tf-run-bad) 35%, var(--tf-rule));\n  background: color-mix(in srgb, var(--tf-run-bad) 7%, transparent);\n  color: var(--tf-run-bad);\n  font-size: calc(9.5px * var(--tf-font-scale, 1));\n}\n.tf-inbox__error strong {\n  display: block;\n  font-weight: 600;\n}\n.tf-inbox__error span {\n  display: block;\n  margin-top: 1px;\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n}\n.tf-inbox__actions {\n  flex: none;\n  display: flex;\n  justify-content: flex-end;\n  gap: 7px;\n  padding: 11px 20px 14px;\n  border-top: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n}\n.tf-inbox__empty {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 7px;\n  color: var(--tf-muted);\n  text-align: center;\n}\n.tf-inbox__empty-icon {\n  width: 46px;\n  height: 46px;\n  display: grid;\n  place-items: center;\n  border: 1px solid var(--tf-rule);\n  color: var(--tf-run-ok);\n  margin-bottom: 4px;\n}\n.tf-inbox__empty h3 {\n  margin: 0;\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(19px * var(--tf-font-scale, 1));\n  font-weight: 500;\n  color: var(--tf-ink);\n}\n.tf-inbox__empty p {\n  margin: 0 0 6px;\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n}\n.tf-tool-dialog {\n  width: min(900px, 96vw);\n  height: min(720px, 90vh);\n  display: flex;\n  flex-direction: column;\n  background: var(--tf-paper);\n  border: 1px solid var(--tf-rule-strong);\n  box-shadow: 0 30px 90px rgba(8, 12, 13, 0.36);\n  animation: tf-inbox-in 220ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n.tf-tool-dialog__body {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(0, 0.92fr);\n  overflow-y: auto;\n}\n.tf-tool-dialog__left {\n  min-width: 0;\n  border-right: 1px solid var(--tf-rule);\n}\n.tf-tool-dialog__right {\n  min-width: 0;\n  padding-bottom: 16px;\n}\n.tf-tool-dialog .tf-inspector__section {\n  padding: 13px 16px;\n}\n.tf-tool-dialog .tf-inspector__section:first-child {\n  border-top: 0;\n}\n.tf-tool-row {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  gap: 9px;\n}\n.tf-tool-icon-select {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.tf-tool-icon-preview {\n  width: 32px;\n  height: 32px;\n  flex: none;\n  display: grid;\n  place-items: center;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n  color: var(--tf-moss);\n}\n.tf-tool-icon-select .tf-select {\n  flex: 1;\n  min-width: 0;\n}\n.tf-tool-dialog code {\n  font-family:\n    ui-monospace,\n    SFMono-Regular,\n    Menlo,\n    monospace;\n  font-size: 0.92em;\n  color: var(--tf-steel);\n}\n.tf-tool-params {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n.tf-tool-param {\n  padding: 8px;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-stone);\n}\n.tf-tool-param__top {\n  display: flex;\n  gap: 5px;\n}\n.tf-tool-param__top .tf-input {\n  height: 29px;\n  background: var(--tf-paper);\n}\n.tf-tool-param__top .tf-input:first-child {\n  flex: 1.1;\n}\n.tf-tool-param__top .tf-input:last-child {\n  flex: 1;\n}\n.tf-tool-param__bottom {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin-top: 5px;\n}\n.tf-tool-param__bottom .tf-select {\n  height: 27px;\n  width: auto;\n  flex: 1;\n  background: var(--tf-paper);\n}\n.tf-tool-param__required {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  color: var(--tf-muted);\n  font-size: calc(8.5px * var(--tf-font-scale, 1));\n  white-space: nowrap;\n}\n.tf-tool-param__required input {\n  width: 12px;\n  height: 12px;\n  accent-color: var(--tf-oxblood);\n}\n.tf-tool-param__bottom > button {\n  width: 22px;\n  height: 22px;\n  flex: none;\n  display: grid;\n  place-items: center;\n  border: 0;\n  background: transparent;\n  color: var(--tf-muted);\n  cursor: pointer;\n}\n.tf-tool-param__bottom > button:hover {\n  color: var(--tf-oxblood);\n}\n.tf-tool-dialog .tf-inbox__actions {\n  padding: 11px 16px 14px;\n}\n.tf-toast-stack {\n  position: fixed;\n  left: 50%;\n  bottom: 18px;\n  z-index: 400;\n  transform: translateX(-50%);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 5px;\n  pointer-events: none;\n  max-width: min(560px, 92vw);\n}\n.tf-toast {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  padding: 7px 11px;\n  background: var(--tf-ink);\n  color: var(--tf-paper);\n  border-left: 2px solid var(--tf-run-ok);\n  box-shadow: 0 8px 24px rgba(12, 16, 18, 0.22);\n  font-size: calc(10.2px * var(--tf-font-scale, 1));\n  animation: tf-toast-in 180ms ease-out;\n}\n.tf-toast.is-warn {\n  border-left-color: var(--tf-run-await);\n}\n.tf-toast.is-error {\n  border-left-color: var(--tf-run-bad);\n}\n.tf-studio-boot {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n  padding: 30px;\n  text-align: center;\n  color: var(--tf-muted);\n}\n.tf-studio-boot__mark {\n  width: 44px;\n  height: 44px;\n  display: grid;\n  place-items: center;\n  background: var(--tf-ink);\n  color: var(--tf-paper);\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: 16px;\n}\n.tf-studio-boot strong {\n  display: block;\n  color: var(--tf-ink);\n  font-family:\n    \"Songti SC\",\n    \"SimSun\",\n    serif;\n  font-size: calc(18px * var(--tf-font-scale, 1));\n  font-weight: 500;\n}\n.tf-studio-boot span {\n  display: block;\n  margin-top: 3px;\n  font-size: calc(10.5px * var(--tf-font-scale, 1));\n}\n.tf-studio-boot__bar {\n  width: 140px;\n  height: 2px;\n  margin-top: 8px;\n  background:\n    linear-gradient(\n      90deg,\n      transparent,\n      var(--tf-oxblood),\n      transparent) 0 0 / 60% 100% no-repeat,\n    var(--tf-rule);\n  animation: tf-boot-slide 1.1s ease-in-out infinite;\n}\n.tf-studio-boot.is-error {\n  gap: 12px;\n}\n.tf-studio-boot.is-error .tf-button {\n  margin-top: 4px;\n}\n.tf-skeleton {\n  background:\n    linear-gradient(\n      90deg,\n      var(--tf-stone),\n      var(--tf-paper),\n      var(--tf-stone));\n  background-size: 200% 100%;\n  animation: tf-shimmer 1.4s linear infinite;\n}\n@keyframes tf-pulse-dot {\n  0%, 100% {\n    opacity: 1;\n    transform: scale(1);\n  }\n  50% {\n    opacity: 0.35;\n    transform: scale(0.75);\n  }\n}\n@keyframes tf-node-pulse {\n  0% {\n    opacity: 0.65;\n    transform: scale(1);\n  }\n  100% {\n    opacity: 0;\n    transform: scale(1.045);\n  }\n}\n@keyframes tf-toast-in {\n  from {\n    opacity: 0;\n    transform: translateY(6px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n@keyframes tf-inbox-in {\n  from {\n    opacity: 0;\n    transform: translateY(8px) scale(0.99);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0) scale(1);\n  }\n}\n@keyframes tf-fade-in {\n  from {\n    opacity: 0;\n  }\n  to {\n    opacity: 1;\n  }\n}\n@keyframes tf-boot-slide {\n  from {\n    background-position: -40% 0, 0 0;\n  }\n  to {\n    background-position: 140% 0, 0 0;\n  }\n}\n@container tf (max-width: 1700px) {\n  .tf-studio .tf-inspector {\n    position: absolute;\n    right: 0;\n    top: 0;\n    bottom: 0;\n    width: min(334px, 92%);\n    z-index: 60;\n    display: none;\n    box-shadow: -22px 0 56px rgba(12, 17, 19, 0.22);\n  }\n  .tf-studio.has-inspector .tf-inspector {\n    display: flex;\n  }\n  .tf-studio.has-inspector .tf-studio-body::after {\n    content: \"\";\n    position: absolute;\n    inset: 0;\n    z-index: 50;\n    background: rgba(18, 23, 26, 0.18);\n    pointer-events: none;\n  }\n  .tf-inspector__close {\n    display: grid !important;\n  }\n  .tf-inspector__head .tf-badge {\n    right: 44px;\n  }\n}\n@container tf (max-width: 1320px) {\n  .tf-studio-left {\n    width: 272px;\n  }\n  .tf-studio .tf-inspector {\n    width: 310px;\n  }\n  .tf-studio-top {\n    grid-template-columns: 272px minmax(0, 1fr) auto;\n  }\n}\n@container tf (max-width: 1120px) {\n  .tf-studio-left {\n    width: 252px;\n  }\n  .tf-studio .tf-inspector {\n    width: 300px;\n  }\n  .tf-studio-top {\n    grid-template-columns: 252px minmax(0, 1fr) auto;\n  }\n  .tf-top-action__label {\n    display: none;\n  }\n  .tf-top-action {\n    width: 33px;\n    padding: 0;\n    justify-content: center;\n  }\n  .tf-top-action--inbox.has-tasks {\n    width: auto;\n    padding: 0 6px;\n  }\n  .tf-studio-top {\n    gap: 10px;\n    padding-right: 10px;\n  }\n  .tf-rundrawer__body {\n    grid-template-columns: minmax(170px, 0.8fr) minmax(190px, 0.9fr) minmax(220px, 1.2fr);\n  }\n}\n@container tf (max-width: 960px) {\n  .tf-studio-left {\n    width: 244px;\n  }\n  .tf-studio-top {\n    grid-template-columns: auto minmax(0, 1fr) auto;\n    height: 56px;\n  }\n  .tf-studio-brand__text {\n    display: none;\n  }\n  .tf-studio .tf-inspector {\n    width: min(342px, 94%);\n  }\n  .tf-rundrawer {\n    flex-basis: 318px;\n  }\n  .tf-rundrawer__body {\n    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n    overflow-y: auto;\n  }\n  .tf-rundrawer__nodes,\n  .tf-rundrawer__events {\n    min-height: 108px;\n    max-height: 128px;\n    border-bottom: 1px solid var(--tf-rule);\n  }\n  .tf-rundrawer__logs {\n    grid-column: 1 / -1;\n    min-height: 112px;\n    max-height: 150px;\n    border-top: 1px solid var(--tf-rule);\n  }\n  .tf-studio-canvasbar__hint {\n    display: none;\n  }\n  .tf-canvas__legend em {\n    display: none;\n  }\n}\n@container tf (max-width: 780px) {\n  .tf-studio-left {\n    width: 218px;\n  }\n  .tf-studio-top__sub .tf-num {\n    display: none;\n  }\n  .tf-wf-rail__foot {\n    display: none;\n  }\n  .tf-palette__hint {\n    display: none;\n  }\n  .tf-palette-item__desc {\n    display: none;\n  }\n  .tf-palette-item {\n    align-items: center;\n    padding: 6px;\n  }\n  .tf-palette-item__label {\n    font-size: calc(10px * var(--tf-font-scale, 1));\n  }\n  .tf-studio-brand__mark {\n    width: 28px;\n    height: 28px;\n    font-size: 11px;\n  }\n  .tf-studio-top__name h1 {\n    font-size: calc(13px * var(--tf-font-scale, 1));\n  }\n  .tf-studio-top__name .tf-badge {\n    display: none;\n  }\n  .tf-inbox {\n    width: 100%;\n    height: 94vh;\n  }\n  .tf-inbox__body {\n    grid-template-columns: 220px minmax(0, 1fr);\n  }\n  .tf-canvas__legend span:nth-child(2),\n  .tf-canvas__legend span:nth-child(3) {\n    display: none;\n  }\n  .tf-quickadd {\n    width: min(292px, calc(100% - 24px));\n  }\n  .tf-tool-dialog {\n    width: 100%;\n    height: 94vh;\n  }\n  .tf-tool-dialog__body {\n    grid-template-columns: 1fr;\n  }\n  .tf-tool-dialog__left {\n    border-right: 0;\n  }\n}\n@container tf (max-width: 660px) {\n  .tf-studio-left {\n    width: 196px;\n  }\n  .tf-studio-top__sub {\n    display: none;\n  }\n  .tf-studio-top__actions {\n    gap: 1px;\n  }\n  .tf-top-icon {\n    display: none;\n  }\n  .tf-inbox-overlay {\n    padding: 0;\n  }\n  .tf-inbox {\n    border: 0;\n  }\n  .tf-inbox__body {\n    grid-template-columns: 1fr;\n    grid-template-rows: 150px minmax(0, 1fr);\n  }\n  .tf-inbox__list {\n    border-right: 0;\n    border-bottom: 1px solid var(--tf-rule);\n    display: flex;\n    gap: 4px;\n    overflow-x: auto;\n    overflow-y: hidden;\n    padding: 6px;\n  }\n  .tf-inbox-item {\n    min-width: 180px;\n  }\n  .tf-payload-grid {\n    grid-template-columns: 1fr;\n  }\n  .tf-rundrawer {\n    flex-basis: 306px;\n  }\n  .tf-rundrawer__meta {\n    display: none;\n  }\n  .tf-canvas__legend {\n    display: none;\n  }\n}\n.tf-inspector__close {\n  display: none;\n  position: absolute;\n  right: 10px;\n  top: 10px;\n  width: 28px;\n  height: 28px;\n  place-items: center;\n  border: 1px solid var(--tf-rule);\n  background: var(--tf-paper);\n  color: var(--tf-muted);\n  cursor: pointer;\n  z-index: 2;\n}\n.tf-inspector__close:hover {\n  color: var(--tf-oxblood);\n}\n@media (prefers-reduced-motion: reduce) {\n  .tf-studio-boot__bar,\n  .tf-node-card__pulse,\n  .tf-run-dot.is-pulse,\n  .tf-run-chip i {\n    animation: none !important;\n  }\n}\n\n/* src/client/page.css */\n"}}})});
