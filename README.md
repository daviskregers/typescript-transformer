# Typescript Transformer

This is an experiment of adding additional typescript compile time transformers.
Currently this looks for all named functions:

```
function hello(name: string) {
    return `Hello, ${name}!`;
}
```

And during compile time will inject a console.log into it:
```
function hello(name) {
    console.log({
        name: "hello",
        location: "/Users/user/projects/probe/typescript-transformers/main.ts:1"
    });
    return `Hello, ${name}!`;
}
```

There is not much use for this exact thing, but it was made as a probe before trying injecting tracing scopes into things.

## Useful resources:

- https://ts-ast-viewer.com
- https://github.com/microsoft/typescript/wiki/Using-the-Compiler-API
