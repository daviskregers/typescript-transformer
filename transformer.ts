import * as ts from 'typescript';
import type { PluginConfig, TransformerExtras } from 'ts-patch';

export default function(program: ts.Program, pluginConfig: PluginConfig, { ts: tsInstance }: TransformerExtras) {
    return (ctx: ts.TransformationContext) => {
        const { factory } = ctx;

        return (sourceFile: ts.SourceFile) => {
            function visit(node: ts.Node): ts.Node {

                if (ts.isFunctionDeclaration(node) && node.name) {
                    const pos = sourceFile.getLineAndCharacterOfPosition(node.pos)
                    const logStatement = factory.createExpressionStatement(
                        factory.createCallExpression(
                            factory.createPropertyAccessExpression(
                                factory.createIdentifier('console'),
                                factory.createIdentifier('log')
                            ),
                            undefined,
                            [
                                factory.createObjectLiteralExpression([
                                    factory.createPropertyAssignment(
                                        factory.createIdentifier('name'),
                                        factory.createStringLiteral(node.name.text)
                                    ),
                                    factory.createPropertyAssignment(
                                        factory.createIdentifier('location'),
                                        factory.createStringLiteral(`${sourceFile.fileName}:${pos.line + 1}`)
                                    ),
                                ])
                            ]
                        ),
                    )

                    const updatedBody = factory.createBlock([
                        logStatement,
                        ...node.body?.statements ?? []
                    ])

                    return factory.updateFunctionDeclaration(
                        node,
                        node.modifiers,
                        node.asteriskToken,
                        node.name,
                        node.typeParameters,
                        node.parameters,
                        node.type,
                        updatedBody
                    )
                }

                return tsInstance.visitEachChild(node, visit, ctx)
            }

            return tsInstance.visitNode(sourceFile, visit)
        }
    }
}
