import * as ts from 'typescript';
import type { PluginConfig, TransformerExtras } from 'ts-patch';

export default function(program: ts.Program, pluginConfig: PluginConfig, { ts: tsInstance }: TransformerExtras) {
    return (ctx: ts.TransformationContext) => {
        const { factory } = ctx;

        return (sourceFile: ts.SourceFile) => {
            function visit(node: ts.Node): ts.Node {

                if (ts.isFunctionDeclaration(node) && node.name) {
                    const logStatement = factory.createExpressionStatement(
                        factory.createCallExpression(
                            factory.createPropertyAccessExpression(
                                factory.createIdentifier('console'),
                                factory.createIdentifier('log')
                            ),
                            undefined,
                            [
                                factory.createStringLiteral(node.name.text)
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
